import { http } from "msw";
import { db } from "@/mocks/data";
import type { Class } from "@/types";
import { HandlerError, guarded, ok, requireRole, withDelay } from "./utils";

let classCounter = db.classes.length;

function guruSchoolIdFor(guruId: string): string | null {
  const mapping = db.guruSchoolMappings.find((m) => m.guruId === guruId && m.active);
  return mapping?.schoolId ?? null;
}

function studentBatchIdFor(studentId: string): string | null {
  const mapping = db.studentBatchMappings.find((m) => m.studentId === studentId && m.active);
  return mapping?.batchId ?? null;
}

function assertCourseAccess(userRole: string, userId: string, courseId: string) {
  const course = db.courses.find((c) => c.id === courseId);
  if (!course) throw new HandlerError("Course not found.", 404, "NOT_FOUND");
  if (userRole === "STUDENT" && course.batchId !== studentBatchIdFor(userId)) {
    throw new HandlerError("You do not have access to this course.", 403, "FORBIDDEN");
  }
  if (userRole === "GURU" && course.schoolId !== guruSchoolIdFor(userId)) {
    throw new HandlerError("You do not have access to this course.", 403, "FORBIDDEN");
  }
  return course;
}

function withProgress(userRole: string, userId: string, classList: Class[]) {
  if (userRole !== "STUDENT") return classList;
  return classList.map((cls) => {
    const progress = db.studentClassProgress.find(
      (p) => p.studentId === userId && p.classId === cls.id
    );
    return { ...cls, progressStatus: progress?.status ?? "NOT_STARTED" };
  });
}

export const classHandlers = [
  http.get("/api/classes", async ({ request }) =>
    guarded(async () => {
      const user = requireRole(request, ["ADMIN", "GURU", "STUDENT"]);
      await withDelay();
      const url = new URL(request.url);
      const courseId = url.searchParams.get("courseId");
      if (!courseId) throw new HandlerError("courseId is required.", 400, "VALIDATION_ERROR");

      assertCourseAccess(user.role, user.id, courseId);

      let result = db.classes.filter((c) => c.courseId === courseId);
      if (user.role === "STUDENT") result = result.filter((c) => c.status === "PUBLISHED");
      result = [...result].sort((a, b) => a.displayOrder - b.displayOrder);

      return ok(withProgress(user.role, user.id, result));
    })
  ),

  http.get("/api/classes/:id", async ({ request, params }) =>
    guarded(async () => {
      const user = requireRole(request, ["ADMIN", "GURU", "STUDENT"]);
      await withDelay();
      const cls = db.classes.find((c) => c.id === params.id);
      if (!cls) throw new HandlerError("Class not found.", 404, "NOT_FOUND");
      assertCourseAccess(user.role, user.id, cls.courseId);
      const [withStatus] = withProgress(user.role, user.id, [cls]);
      return ok(withStatus);
    })
  ),

  http.post("/api/classes", async ({ request }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN"]);
      await withDelay(500);
      const body = (await request.json()) as Partial<Class>;
      if (!body.title || !body.courseId || !body.youtubeVideoId || !body.classDate) {
        throw new HandlerError(
          "Class title, course, class date and YouTube video ID are required.",
          400,
          "VALIDATION_ERROR"
        );
      }
      const course = db.courses.find((c) => c.id === body.courseId);
      if (!course) throw new HandlerError("Selected course was not found.", 400, "VALIDATION_ERROR");

      classCounter += 1;
      const siblingCount = db.classes.filter((c) => c.courseId === course.id).length;
      const newClass: Class = {
        id: `class-${classCounter}`,
        courseId: course.id,
        classNumber: body.classNumber ?? siblingCount + 1,
        title: body.title,
        classDate: body.classDate,
        description: body.description ?? "",
        youtubeVideoId: body.youtubeVideoId,
        durationMinutes: body.durationMinutes ?? 45,
        displayOrder: siblingCount + 1,
        status: body.status ?? "DRAFT",
        createdAt: new Date().toISOString().slice(0, 10),
      };
      db.classes.push(newClass);
      return ok(newClass, 201);
    })
  ),

  http.patch("/api/classes/:id", async ({ request, params }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN"]);
      await withDelay(500);
      const cls = db.classes.find((c) => c.id === params.id);
      if (!cls) throw new HandlerError("Class not found.", 404, "NOT_FOUND");
      const body = (await request.json()) as Partial<Class>;
      Object.assign(cls, body);
      return ok(cls);
    })
  ),

  http.delete("/api/classes/:id", async ({ request, params }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN"]);
      await withDelay(500);
      const index = db.classes.findIndex((c) => c.id === params.id);
      if (index === -1) throw new HandlerError("Class not found.", 404, "NOT_FOUND");
      db.classes.splice(index, 1);
      return ok({ message: "Class deleted." });
    })
  ),

  http.patch("/api/classes/:id/status", async ({ request, params }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN"]);
      await withDelay();
      const cls = db.classes.find((c) => c.id === params.id);
      if (!cls) throw new HandlerError("Class not found.", 404, "NOT_FOUND");
      const body = (await request.json()) as { status: Class["status"] };
      cls.status = body.status;
      return ok(cls);
    })
  ),

  http.patch("/api/classes/reorder", async ({ request }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN"]);
      await withDelay();
      const body = (await request.json()) as { orderedIds: string[] };
      body.orderedIds.forEach((id, index) => {
        const cls = db.classes.find((c) => c.id === id);
        if (cls) {
          cls.displayOrder = index + 1;
          cls.classNumber = index + 1;
        }
      });
      return ok({ message: "Class order updated." });
    })
  ),
];
