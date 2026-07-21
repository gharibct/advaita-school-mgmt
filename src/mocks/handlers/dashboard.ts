import { http } from "msw";
import { db } from "@/mocks/data";
import { courseCompletionStatus, summarizeProgress } from "@/lib/progress-utils";
import { guarded, ok, requireRole, withDelay } from "./utils";

function guruSchoolIdFor(guruId: string): string | null {
  const mapping = db.guruSchoolMappings.find((m) => m.guruId === guruId && m.active);
  return mapping?.schoolId ?? null;
}

export const dashboardHandlers = [
  http.get("/api/dashboard/student", async ({ request }) =>
    guarded(async () => {
      const user = requireRole(request, ["STUDENT"]);
      await withDelay();

      const mapping = db.studentBatchMappings.find((m) => m.studentId === user.id && m.active);
      const batch = mapping ? db.batches.find((b) => b.id === mapping.batchId) : undefined;
      const school = mapping ? db.schools.find((s) => s.id === mapping.schoolId) : undefined;
      const batchCourses = batch
        ? db.courses.filter((c) => c.batchId === batch.id && c.status === "PUBLISHED")
        : [];

      const progress = db.studentClassProgress.filter((p) => p.studentId === user.id);

      const courseCards = batchCourses.map((course) => {
        const courseClasses = db.classes
          .filter((c) => c.courseId === course.id && c.status === "PUBLISHED")
          .sort((a, b) => a.displayOrder - b.displayOrder);
        const classIds = courseClasses.map((c) => c.id);
        const summary = summarizeProgress(classIds, progress);
        return {
          course,
          ...summary,
          completionStatus: courseCompletionStatus(summary.percentage),
        };
      });

      const totalClasses = courseCards.reduce((sum, c) => sum + c.total, 0);
      const completedClasses = courseCards.reduce((sum, c) => sum + c.completed, 0);
      const overallPercentage = totalClasses === 0 ? 0 : Math.round((completedClasses / totalClasses) * 100);

      const allClasses = batchCourses.flatMap((course) =>
        db.classes
          .filter((c) => c.courseId === course.id && c.status === "PUBLISHED")
          .map((c) => ({ cls: c, course }))
      );

      const pendingClasses = allClasses
        .filter(({ cls }) => {
          const p = progress.find((pr) => pr.classId === cls.id);
          return !p || p.status === "NOT_STARTED";
        })
        .sort((a, b) => (a.cls.classDate < b.cls.classDate ? -1 : 1))
        .slice(0, 5)
        .map(({ cls, course }) => ({ class: cls, courseTitle: course.title }));

      const continueLearning = pendingClasses[0] ?? null;

      const recentClasses = [...allClasses]
        .filter(({ cls }) => {
          const p = progress.find((pr) => pr.classId === cls.id);
          return p && p.status !== "NOT_STARTED";
        })
        .sort((a, b) => {
          const pa = progress.find((pr) => pr.classId === a.cls.id)?.updatedAt ?? "";
          const pb = progress.find((pr) => pr.classId === b.cls.id)?.updatedAt ?? "";
          return pa < pb ? 1 : -1;
        })
        .slice(0, 5)
        .map(({ cls, course }) => ({ class: cls, courseTitle: course.title }));

      const publicQuestions = db.questions
        .filter((q) => q.visibility === "PUBLIC" && q.schoolId === mapping?.schoolId)
        .sort((a, b) => (a.askedAt < b.askedAt ? 1 : -1))
        .slice(0, 3)
        .map((q) => {
          const answer = db.answers.find((a) => a.questionId === q.id);
          return { ...q, hasAnswer: !!answer };
        });

      return ok({
        school,
        batch,
        overallPercentage,
        totalClasses,
        completedClasses,
        continueLearning,
        liveClassToday: null,
        courseCards,
        pendingClasses,
        recentClasses,
        publicQuestions,
      });
    })
  ),

  http.get("/api/dashboard/guru", async ({ request }) =>
    guarded(async () => {
      const user = requireRole(request, ["GURU"]);
      await withDelay();
      const schoolId = guruSchoolIdFor(user.id);
      const school = db.schools.find((s) => s.id === schoolId);
      const batches = db.batches.filter((b) => b.schoolId === schoolId);
      const courses = db.courses.filter((c) => c.schoolId === schoolId);
      const mappings = db.studentBatchMappings.filter((m) => m.schoolId === schoolId && m.active);
      const students = mappings
        .map((m) => db.users.find((u) => u.id === m.studentId))
        .filter((s): s is NonNullable<typeof s> => !!s);

      let totalPercentage = 0;
      let totalAttended = 0;
      let totalWatched = 0;
      let totalClassesAll = 0;
      const studentsRequiringAttention: { id: string; fullName: string; percentage: number }[] = [];

      students.forEach((student) => {
        const mapping = mappings.find((m) => m.studentId === student.id)!;
        const batchCourses = courses.filter((c) => c.batchId === mapping.batchId && c.status === "PUBLISHED");
        const classIds = batchCourses.flatMap((c) =>
          db.classes.filter((cl) => cl.courseId === c.id && cl.status === "PUBLISHED").map((cl) => cl.id)
        );
        const summary = summarizeProgress(
          classIds,
          db.studentClassProgress.filter((p) => p.studentId === student.id)
        );
        totalPercentage += summary.percentage;
        totalAttended += summary.attendedInPerson;
        totalWatched += summary.watched;
        totalClassesAll += summary.total;
        if (summary.percentage < 25 && summary.total > 0) {
          studentsRequiringAttention.push({ id: student.id, fullName: student.fullName, percentage: summary.percentage });
        }
      });

      const averageCompletion = students.length === 0 ? 0 : Math.round(totalPercentage / students.length);

      const schoolQuestions = db.questions.filter((q) => q.schoolId === schoolId);
      const pendingQuestions = schoolQuestions.filter((q) => q.status === "OPEN").length;
      const recentlyAnswered = db.answers
        .filter((a) => {
          const q = db.questions.find((question) => question.id === a.questionId);
          return q?.schoolId === schoolId;
        })
        .sort((a, b) => (a.answeredAt < b.answeredAt ? 1 : -1))
        .slice(0, 5)
        .map((a) => {
          const question = db.questions.find((q) => q.id === a.questionId);
          return { answer: a, question };
        });

      return ok({
        school,
        totalBatches: batches.length,
        totalStudents: students.length,
        totalCourses: courses.length,
        averageCompletion,
        attendanceSummary: { watched: totalWatched, attendedInPerson: totalAttended, totalClasses: totalClassesAll },
        pendingQuestions,
        recentlyAnswered,
        studentsRequiringAttention: studentsRequiringAttention.slice(0, 5),
      });
    })
  ),

  http.get("/api/dashboard/admin", async ({ request }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN"]);
      await withDelay();

      const students = db.users.filter((u) => u.role === "STUDENT");
      const activeStudents = students.filter((s) => s.status === "ACTIVE");
      const gurus = db.users.filter((u) => u.role === "GURU");

      let totalPercentage = 0;
      let countedStudents = 0;
      activeStudents.forEach((student) => {
        const mapping = db.studentBatchMappings.find((m) => m.studentId === student.id && m.active);
        if (!mapping) return;
        const batchCourses = db.courses.filter((c) => c.batchId === mapping.batchId && c.status === "PUBLISHED");
        const classIds = batchCourses.flatMap((c) =>
          db.classes.filter((cl) => cl.courseId === c.id && cl.status === "PUBLISHED").map((cl) => cl.id)
        );
        const summary = summarizeProgress(
          classIds,
          db.studentClassProgress.filter((p) => p.studentId === student.id)
        );
        if (summary.total > 0) {
          totalPercentage += summary.percentage;
          countedStudents += 1;
        }
      });
      const averageCompletion = countedStudents === 0 ? 0 : Math.round(totalPercentage / countedStudents);

      const pendingQuestions = db.questions.filter((q) => q.status === "OPEN").length;
      const recentActivity = [...db.auditRecords]
        .sort((a, b) => (a.timestamp < b.timestamp ? 1 : -1))
        .slice(0, 8);

      return ok({
        totalSchools: db.schools.length,
        totalBatches: db.batches.length,
        totalCourses: db.courses.length,
        totalClasses: db.classes.length,
        totalStudents: students.length,
        totalGurus: gurus.length,
        activeStudents: activeStudents.length,
        averageCompletion,
        pendingQuestions,
        recentActivity,
      });
    })
  ),
];
