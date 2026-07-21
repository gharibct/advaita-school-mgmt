import { http } from "msw";
import { db } from "@/mocks/data";
import type { Question, QuestionStatus, QuestionVisibility } from "@/types";
import { HandlerError, guarded, ok, requireRole, withDelay } from "./utils";

let questionCounter = db.questions.length;
let answerCounter = db.answers.length;

function guruSchoolIdFor(guruId: string): string | null {
  const mapping = db.guruSchoolMappings.find((m) => m.guruId === guruId && m.active);
  return mapping?.schoolId ?? null;
}

function studentBatchIdFor(studentId: string): string | null {
  const mapping = db.studentBatchMappings.find((m) => m.studentId === studentId && m.active);
  return mapping?.batchId ?? null;
}

function enrich(question: Question) {
  const student = db.users.find((u) => u.id === question.studentId);
  const cls = question.classId ? db.classes.find((c) => c.id === question.classId) : undefined;
  const course = question.courseId ? db.courses.find((c) => c.id === question.courseId) : undefined;
  const school = db.schools.find((s) => s.id === question.schoolId);
  const answer = db.answers.find((a) => a.questionId === question.id);
  const guru = answer ? db.users.find((u) => u.id === answer.guruId) : undefined;

  return {
    ...question,
    studentName: student?.fullName ?? "Unknown",
    className: cls?.title ?? null,
    courseTitle: course?.title ?? null,
    schoolName: school?.name ?? null,
    answer: answer
      ? { ...answer, guruName: guru?.fullName ?? "Guru" }
      : null,
  };
}

export const questionHandlers = [
  http.get("/api/questions", async ({ request }) =>
    guarded(async () => {
      const user = requireRole(request, ["ADMIN", "GURU", "STUDENT"]);
      await withDelay();
      const url = new URL(request.url);
      let result = [...db.questions];

      if (user.role === "STUDENT") {
        const scope = url.searchParams.get("scope") ?? "all";
        if (scope === "mine") {
          result = result.filter((q) => q.studentId === user.id);
        } else if (scope === "public") {
          result = result.filter((q) => q.visibility === "PUBLIC");
        } else {
          result = result.filter((q) => q.visibility === "PUBLIC" || q.studentId === user.id);
        }
      } else if (user.role === "GURU") {
        const schoolId = guruSchoolIdFor(user.id);
        result = result.filter((q) => q.schoolId === schoolId);
      }

      const type = url.searchParams.get("type");
      if (type) result = result.filter((q) => q.type === type);
      const status = url.searchParams.get("status");
      if (status) result = result.filter((q) => q.status === status);
      const visibility = url.searchParams.get("visibility");
      if (visibility) result = result.filter((q) => q.visibility === visibility);
      const classId = url.searchParams.get("classId");
      if (classId) result = result.filter((q) => q.classId === classId);
      const schoolId = url.searchParams.get("schoolId");
      if (schoolId && user.role === "ADMIN") result = result.filter((q) => q.schoolId === schoolId);

      result.sort((a, b) => (a.askedAt < b.askedAt ? 1 : -1));
      return ok(result.map(enrich));
    })
  ),

  http.get("/api/questions/:id", async ({ request, params }) =>
    guarded(async () => {
      const user = requireRole(request, ["ADMIN", "GURU", "STUDENT"]);
      await withDelay();
      const question = db.questions.find((q) => q.id === params.id);
      if (!question) throw new HandlerError("Question not found.", 404, "NOT_FOUND");

      if (user.role === "STUDENT" && question.visibility === "PRIVATE" && question.studentId !== user.id) {
        throw new HandlerError("You do not have access to this question.", 403, "FORBIDDEN");
      }
      if (user.role === "GURU" && question.schoolId !== guruSchoolIdFor(user.id)) {
        throw new HandlerError("You do not have access to this question.", 403, "FORBIDDEN");
      }

      return ok(enrich(question));
    })
  ),

  http.post("/api/questions", async ({ request }) =>
    guarded(async () => {
      const user = requireRole(request, ["STUDENT"]);
      await withDelay(400);
      const body = (await request.json()) as { classId?: string; questionText: string };

      const text = body.questionText?.trim() ?? "";
      if (text.length < 10) {
        throw new HandlerError("Question must be at least 10 characters long.", 400, "VALIDATION_ERROR");
      }
      if (text.length > 1000) {
        throw new HandlerError("Question must be under 1000 characters.", 400, "VALIDATION_ERROR");
      }

      const batchId = studentBatchIdFor(user.id);
      const mapping = db.studentBatchMappings.find((m) => m.studentId === user.id && m.active);
      let courseId: string | undefined;

      if (body.classId) {
        const cls = db.classes.find((c) => c.id === body.classId);
        if (!cls) throw new HandlerError("Class not found.", 404, "NOT_FOUND");
        const course = db.courses.find((c) => c.id === cls.courseId);
        if (!course || course.batchId !== batchId) {
          throw new HandlerError("You do not have access to this class.", 403, "FORBIDDEN");
        }
        courseId = cls.courseId;
      }

      questionCounter += 1;
      const question: Question = {
        id: `question-new-${questionCounter}`,
        type: body.classId ? "CLASS_SPECIFIC" : "GENERAL",
        visibility: "PRIVATE",
        status: "OPEN",
        studentId: user.id,
        classId: body.classId,
        courseId,
        schoolId: mapping?.schoolId ?? "",
        questionText: text,
        askedAt: new Date().toISOString().slice(0, 10),
        updatedAt: new Date().toISOString().slice(0, 10),
      };
      db.questions.push(question);

      return ok(enrich(question), 201);
    })
  ),

  http.patch("/api/questions/:id", async ({ request, params }) =>
    guarded(async () => {
      const user = requireRole(request, ["ADMIN", "GURU"]);
      await withDelay(400);
      const question = db.questions.find((q) => q.id === params.id);
      if (!question) throw new HandlerError("Question not found.", 404, "NOT_FOUND");
      if (user.role === "GURU" && question.schoolId !== guruSchoolIdFor(user.id)) {
        throw new HandlerError("You do not have access to this question.", 403, "FORBIDDEN");
      }

      const body = (await request.json()) as { questionText?: string };
      if (body.questionText !== undefined) {
        const text = body.questionText.trim();
        if (text.length < 10) {
          throw new HandlerError("Question must be at least 10 characters long.", 400, "VALIDATION_ERROR");
        }
        question.questionText = text;
      }
      question.updatedAt = new Date().toISOString().slice(0, 10);
      return ok(enrich(question));
    })
  ),

  http.delete("/api/questions/:id", async ({ request, params }) =>
    guarded(async () => {
      const user = requireRole(request, ["ADMIN", "GURU"]);
      await withDelay(400);
      const index = db.questions.findIndex((q) => q.id === params.id);
      if (index === -1) throw new HandlerError("Question not found.", 404, "NOT_FOUND");
      const question = db.questions[index];
      if (user.role === "GURU" && question.schoolId !== guruSchoolIdFor(user.id)) {
        throw new HandlerError("You do not have access to this question.", 403, "FORBIDDEN");
      }
      db.questions.splice(index, 1);
      const answerIndex = db.answers.findIndex((a) => a.questionId === question.id);
      if (answerIndex !== -1) db.answers.splice(answerIndex, 1);
      return ok({ message: "Question deleted." });
    })
  ),

  http.post("/api/questions/:id/answer", async ({ request, params }) =>
    guarded(async () => {
      const user = requireRole(request, ["GURU"]);
      await withDelay(500);
      const question = db.questions.find((q) => q.id === params.id);
      if (!question) throw new HandlerError("Question not found.", 404, "NOT_FOUND");
      if (question.schoolId !== guruSchoolIdFor(user.id)) {
        throw new HandlerError("You do not have access to this question.", 403, "FORBIDDEN");
      }

      const body = (await request.json()) as { answerText: string };
      const text = body.answerText?.trim() ?? "";
      if (text.length < 5) {
        throw new HandlerError("Answer must be at least 5 characters long.", 400, "VALIDATION_ERROR");
      }

      let answer = db.answers.find((a) => a.questionId === question.id);
      if (answer) {
        answer.answerText = text;
        answer.answeredAt = new Date().toISOString().slice(0, 10);
      } else {
        answerCounter += 1;
        answer = {
          id: `answer-new-${answerCounter}`,
          questionId: question.id,
          guruId: user.id,
          answerText: text,
          answeredAt: new Date().toISOString().slice(0, 10),
        };
        db.answers.push(answer);
      }
      question.status = "ANSWERED";
      question.updatedAt = answer.answeredAt;

      return ok(enrich(question));
    })
  ),

  http.patch("/api/questions/:id/status", async ({ request, params }) =>
    guarded(async () => {
      const user = requireRole(request, ["ADMIN", "GURU"]);
      await withDelay();
      const question = db.questions.find((q) => q.id === params.id);
      if (!question) throw new HandlerError("Question not found.", 404, "NOT_FOUND");
      if (user.role === "GURU" && question.schoolId !== guruSchoolIdFor(user.id)) {
        throw new HandlerError("You do not have access to this question.", 403, "FORBIDDEN");
      }
      const body = (await request.json()) as { status: QuestionStatus };
      question.status = body.status;
      question.updatedAt = new Date().toISOString().slice(0, 10);
      return ok(enrich(question));
    })
  ),

  http.patch("/api/questions/:id/visibility", async ({ request, params }) =>
    guarded(async () => {
      const user = requireRole(request, ["ADMIN", "GURU"]);
      await withDelay();
      const question = db.questions.find((q) => q.id === params.id);
      if (!question) throw new HandlerError("Question not found.", 404, "NOT_FOUND");
      if (user.role === "GURU" && question.schoolId !== guruSchoolIdFor(user.id)) {
        throw new HandlerError("You do not have access to this question.", 403, "FORBIDDEN");
      }
      const body = (await request.json()) as { visibility: QuestionVisibility };
      question.visibility = body.visibility;
      question.updatedAt = new Date().toISOString().slice(0, 10);
      return ok(enrich(question));
    })
  ),
];
