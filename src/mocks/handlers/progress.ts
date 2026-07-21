import { http } from "msw";
import { db } from "@/mocks/data";
import type { ClassProgressStatus } from "@/types";
import { courseCompletionStatus, summarizeProgress } from "@/lib/progress-utils";
import { HandlerError, guarded, ok, requireRole, toPublicUser, withDelay } from "./utils";

function guruSchoolIdFor(guruId: string): string | null {
  const mapping = db.guruSchoolMappings.find((m) => m.guruId === guruId && m.active);
  return mapping?.schoolId ?? null;
}

function studentBatchMapping(studentId: string) {
  return db.studentBatchMappings.find((m) => m.studentId === studentId && m.active);
}

function buildStudentCourseSummary(studentId: string, includeClasses = false) {
  const mapping = studentBatchMapping(studentId);
  if (!mapping) return [];
  const batchCourses = db.courses.filter((c) => c.batchId === mapping.batchId && c.status === "PUBLISHED");
  const studentProgress = db.studentClassProgress.filter((p) => p.studentId === studentId);
  return batchCourses.map((course) => {
    const courseClasses = db.classes
      .filter((c) => c.courseId === course.id && c.status === "PUBLISHED")
      .sort((a, b) => a.displayOrder - b.displayOrder);
    const classIds = courseClasses.map((c) => c.id);
    const summary = summarizeProgress(classIds, studentProgress);
    return {
      course,
      ...summary,
      completionStatus: courseCompletionStatus(summary.percentage),
      classes: includeClasses
        ? courseClasses.map((cls) => ({
            class: cls,
            status: studentProgress.find((p) => p.classId === cls.id)?.status ?? "NOT_STARTED",
          }))
        : undefined,
    };
  });
}

export const progressHandlers = [
  http.get("/api/progress/student/:studentId", async ({ request, params }) =>
    guarded(async () => {
      const user = requireRole(request, ["ADMIN", "GURU", "STUDENT"]);
      await withDelay();
      const studentId = params.studentId as string;

      if (user.role === "STUDENT" && user.id !== studentId) {
        throw new HandlerError("You can only view your own progress.", 403, "FORBIDDEN");
      }
      const student = db.users.find((u) => u.id === studentId && u.role === "STUDENT");
      if (!student) throw new HandlerError("Student not found.", 404, "NOT_FOUND");

      const mapping = studentBatchMapping(studentId);
      if (user.role === "GURU" && mapping?.schoolId !== guruSchoolIdFor(user.id)) {
        throw new HandlerError("You do not have access to this student.", 403, "FORBIDDEN");
      }

      const courseSummaries = buildStudentCourseSummary(studentId, true);
      const totalClasses = courseSummaries.reduce((sum, c) => sum + c.total, 0);
      const completedClasses = courseSummaries.reduce((sum, c) => sum + c.completed, 0);
      const overallPercentage = totalClasses === 0 ? 0 : Math.round((completedClasses / totalClasses) * 100);

      return ok({
        student: toPublicUser(student),
        batch: mapping ? db.batches.find((b) => b.id === mapping.batchId) : null,
        school: mapping ? db.schools.find((s) => s.id === mapping.schoolId) : null,
        overallPercentage,
        totalClasses,
        completedClasses,
        courseSummaries,
      });
    })
  ),

  http.post("/api/progress", async ({ request }) =>
    guarded(async () => {
      const user = requireRole(request, ["STUDENT"]);
      await withDelay(300);
      const body = (await request.json()) as { classId: string; status: ClassProgressStatus };

      const cls = db.classes.find((c) => c.id === body.classId);
      if (!cls) throw new HandlerError("Class not found.", 404, "NOT_FOUND");

      const mapping = studentBatchMapping(user.id);
      const course = db.courses.find((c) => c.id === cls.courseId);
      if (!course || !mapping || course.batchId !== mapping.batchId) {
        throw new HandlerError("You do not have access to this class.", 403, "FORBIDDEN");
      }

      let record = db.studentClassProgress.find(
        (p) => p.studentId === user.id && p.classId === body.classId
      );
      if (record) {
        record.status = body.status;
        record.updatedAt = new Date().toISOString().slice(0, 10);
      } else {
        record = {
          id: `progress-new-${db.studentClassProgress.length + 1}`,
          studentId: user.id,
          classId: body.classId,
          courseId: cls.courseId,
          status: body.status,
          updatedAt: new Date().toISOString().slice(0, 10),
        };
        db.studentClassProgress.push(record);
      }

      return ok(record);
    })
  ),

  http.get("/api/progress/guru-students", async ({ request }) =>
    guarded(async () => {
      const user = requireRole(request, ["ADMIN", "GURU"]);
      await withDelay();
      const url = new URL(request.url);
      const schoolIdParam = url.searchParams.get("schoolId");
      const batchId = url.searchParams.get("batchId");
      const courseId = url.searchParams.get("courseId");
      const completionStatus = url.searchParams.get("completionStatus");

      const schoolId = user.role === "GURU" ? guruSchoolIdFor(user.id) : schoolIdParam;

      const studentUsers = db.users.filter((u) => u.role === "STUDENT");
      let mappings = db.studentBatchMappings.filter((m) => m.active);
      if (schoolId) mappings = mappings.filter((m) => m.schoolId === schoolId);
      if (batchId) mappings = mappings.filter((m) => m.batchId === batchId);

      const rows = mappings
        .map((mapping) => {
          const student = studentUsers.find((s) => s.id === mapping.studentId);
          if (!student) return null;
          const batch = db.batches.find((b) => b.id === mapping.batchId);
          let courseSummaries = buildStudentCourseSummary(student.id);
          if (courseId) courseSummaries = courseSummaries.filter((c) => c.course.id === courseId);
          if (courseSummaries.length === 0 && courseId) return null;

          const totalClasses = courseSummaries.reduce((sum, c) => sum + c.total, 0);
          const watched = courseSummaries.reduce((sum, c) => sum + c.watched, 0);
          const attendedInPerson = courseSummaries.reduce((sum, c) => sum + c.attendedInPerson, 0);
          const completed = watched + attendedInPerson;
          const pending = totalClasses - completed;
          const percentage = totalClasses === 0 ? 0 : Math.round((completed / totalClasses) * 100);
          const status = courseCompletionStatus(percentage);
          const progressRecords = db.studentClassProgress.filter((p) => p.studentId === student.id);
          const lastActivity = progressRecords
            .map((p) => p.updatedAt)
            .sort()
            .reverse()[0];

          return {
            student: toPublicUser(student),
            batchId: mapping.batchId,
            batchName: batch?.name ?? "",
            totalClasses,
            watched,
            attendedInPerson,
            pending,
            percentage,
            completionStatus: status,
            lastActivityDate: lastActivity ?? null,
          };
        })
        .filter((row): row is NonNullable<typeof row> => row !== null);

      const filtered = completionStatus
        ? rows.filter((r) => r.completionStatus === completionStatus)
        : rows;

      return ok(filtered);
    })
  ),
];
