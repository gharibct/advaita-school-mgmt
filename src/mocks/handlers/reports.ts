import { http } from "msw";
import { db } from "@/mocks/data";
import { summarizeProgress } from "@/lib/progress-utils";
import { guarded, ok, requireRole, withDelay } from "./utils";

function studentSummary(studentId: string, batchId: string) {
  const batchCourses = db.courses.filter((c) => c.batchId === batchId && c.status === "PUBLISHED");
  const classIds = batchCourses.flatMap((c) =>
    db.classes.filter((cl) => cl.courseId === c.id && cl.status === "PUBLISHED").map((cl) => cl.id)
  );
  return summarizeProgress(classIds, db.studentClassProgress.filter((p) => p.studentId === studentId));
}

export const reportHandlers = [
  http.get("/api/reports/completion-by-school", async ({ request }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN"]);
      await withDelay();
      const rows = db.schools.map((school) => {
        const mappings = db.studentBatchMappings.filter((m) => m.schoolId === school.id && m.active);
        const percentages = mappings.map((m) => studentSummary(m.studentId, m.batchId).percentage);
        const average = percentages.length === 0 ? 0 : Math.round(percentages.reduce((a, b) => a + b, 0) / percentages.length);
        return { schoolId: school.id, schoolName: school.name, studentCount: mappings.length, averageCompletion: average };
      });
      return ok(rows);
    })
  ),

  http.get("/api/reports/completion-by-batch", async ({ request }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN"]);
      await withDelay();
      const url = new URL(request.url);
      const schoolId = url.searchParams.get("schoolId");
      const batches = schoolId ? db.batches.filter((b) => b.schoolId === schoolId) : db.batches;
      const rows = batches.map((batch) => {
        const mappings = db.studentBatchMappings.filter((m) => m.batchId === batch.id && m.active);
        const percentages = mappings.map((m) => studentSummary(m.studentId, batch.id).percentage);
        const average = percentages.length === 0 ? 0 : Math.round(percentages.reduce((a, b) => a + b, 0) / percentages.length);
        return { batchId: batch.id, batchName: batch.name, studentCount: mappings.length, averageCompletion: average };
      });
      return ok(rows);
    })
  ),

  http.get("/api/reports/completion-by-course", async ({ request }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN"]);
      await withDelay();
      const url = new URL(request.url);
      const batchId = url.searchParams.get("batchId");
      const courseList = batchId ? db.courses.filter((c) => c.batchId === batchId) : db.courses;
      const rows = courseList.map((course) => {
        const classIds = db.classes.filter((c) => c.courseId === course.id).map((c) => c.id);
        const mappings = db.studentBatchMappings.filter((m) => m.batchId === course.batchId && m.active);
        const percentages = mappings.map(
          (m) => summarizeProgress(classIds, db.studentClassProgress.filter((p) => p.studentId === m.studentId)).percentage
        );
        const average = percentages.length === 0 ? 0 : Math.round(percentages.reduce((a, b) => a + b, 0) / percentages.length);
        return { courseId: course.id, courseTitle: course.title, studentCount: mappings.length, averageCompletion: average };
      });
      return ok(rows);
    })
  ),

  http.get("/api/reports/class-wise-completion", async ({ request }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN"]);
      await withDelay();
      const url = new URL(request.url);
      const courseId = url.searchParams.get("courseId");
      if (!courseId) return ok([]);
      const courseClasses = db.classes.filter((c) => c.courseId === courseId).sort((a, b) => a.displayOrder - b.displayOrder);
      const course = db.courses.find((c) => c.id === courseId);
      const totalStudents = db.studentBatchMappings.filter((m) => m.batchId === course?.batchId && m.active).length;
      const rows = courseClasses.map((cls) => {
        const records = db.studentClassProgress.filter((p) => p.classId === cls.id);
        const completed = records.filter((r) => r.status !== "NOT_STARTED").length;
        return {
          classId: cls.id,
          classTitle: cls.title,
          classNumber: cls.classNumber,
          completed,
          totalStudents,
          percentage: totalStudents === 0 ? 0 : Math.round((completed / totalStudents) * 100),
        };
      });
      return ok(rows);
    })
  ),

  http.get("/api/reports/watched-vs-attended", async ({ request }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN"]);
      await withDelay();
      const watched = db.studentClassProgress.filter((p) => p.status === "WATCHED").length;
      const attendedInPerson = db.studentClassProgress.filter((p) => p.status === "ATTENDED_IN_PERSON").length;
      const notStarted = db.studentClassProgress.filter((p) => p.status === "NOT_STARTED").length;
      return ok({ watched, attendedInPerson, notStarted });
    })
  ),

  http.get("/api/reports/pending-students", async ({ request }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN"]);
      await withDelay();
      const rows = db.studentBatchMappings
        .filter((m) => m.active)
        .map((m) => {
          const student = db.users.find((u) => u.id === m.studentId);
          const batch = db.batches.find((b) => b.id === m.batchId);
          const summary = studentSummary(m.studentId, m.batchId);
          return {
            studentId: m.studentId,
            studentName: student?.fullName ?? "",
            batchName: batch?.name ?? "",
            percentage: summary.percentage,
            pending: summary.notStarted,
          };
        })
        .filter((r) => r.percentage < 30)
        .sort((a, b) => a.percentage - b.percentage);
      return ok(rows);
    })
  ),

  http.get("/api/reports/qna-status-summary", async ({ request }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN"]);
      await withDelay();
      return ok({
        open: db.questions.filter((q) => q.status === "OPEN").length,
        answered: db.questions.filter((q) => q.status === "ANSWERED").length,
        closed: db.questions.filter((q) => q.status === "CLOSED").length,
        classSpecific: db.questions.filter((q) => q.type === "CLASS_SPECIFIC").length,
        general: db.questions.filter((q) => q.type === "GENERAL").length,
        publicCount: db.questions.filter((q) => q.visibility === "PUBLIC").length,
        privateCount: db.questions.filter((q) => q.visibility === "PRIVATE").length,
      });
    })
  ),

  http.get("/api/reports/pending-guru-responses", async ({ request }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN"]);
      await withDelay();
      const openQuestions = db.questions.filter((q) => q.status === "OPEN");
      const rows = db.schools.map((school) => {
        const mapping = db.guruSchoolMappings.find((m) => m.schoolId === school.id && m.active);
        const guru = mapping ? db.users.find((u) => u.id === mapping.guruId) : undefined;
        const pending = openQuestions.filter((q) => q.schoolId === school.id).length;
        return { schoolId: school.id, schoolName: school.name, guruName: guru?.fullName ?? "Unassigned", pending };
      });
      return ok(rows.sort((a, b) => b.pending - a.pending));
    })
  ),
];
