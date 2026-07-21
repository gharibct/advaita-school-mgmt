import { http } from "msw";
import { db } from "@/mocks/data";
import type { Class, Course } from "@/types";
import { HandlerError, guarded, ok, requireRole, withDelay } from "./utils";

let courseCounter = db.courses.length;
let classCounter = db.classes.length;

function guruSchoolIdFor(guruId: string): string | null {
  const mapping = db.guruSchoolMappings.find((m) => m.guruId === guruId && m.active);
  return mapping?.schoolId ?? null;
}

function studentBatchIdFor(studentId: string): string | null {
  const mapping = db.studentBatchMappings.find((m) => m.studentId === studentId && m.active);
  return mapping?.batchId ?? null;
}

export const courseHandlers = [
  http.get("/api/courses", async ({ request }) =>
    guarded(async () => {
      const user = requireRole(request, ["ADMIN", "GURU", "STUDENT"]);
      await withDelay();
      const url = new URL(request.url);
      let result = [...db.courses];

      if (user.role === "STUDENT") {
        const batchId = studentBatchIdFor(user.id);
        result = result.filter((c) => c.batchId === batchId && c.status === "PUBLISHED");
      } else if (user.role === "GURU") {
        const schoolId = guruSchoolIdFor(user.id);
        result = result.filter((c) => c.schoolId === schoolId);
        const schoolIdParam = url.searchParams.get("schoolId");
        if (schoolIdParam) result = result.filter((c) => c.schoolId === schoolIdParam);
      } else {
        const schoolId = url.searchParams.get("schoolId");
        if (schoolId) result = result.filter((c) => c.schoolId === schoolId);
      }

      const batchId = url.searchParams.get("batchId");
      if (batchId) result = result.filter((c) => c.batchId === batchId);
      const status = url.searchParams.get("status");
      if (status) result = result.filter((c) => c.status === status);

      result.sort((a, b) => a.displayOrder - b.displayOrder);
      return ok(result);
    })
  ),

  http.get("/api/courses/:id", async ({ request, params }) =>
    guarded(async () => {
      const user = requireRole(request, ["ADMIN", "GURU", "STUDENT"]);
      await withDelay();
      const course = db.courses.find((c) => c.id === params.id);
      if (!course) throw new HandlerError("Course not found.", 404, "NOT_FOUND");

      if (user.role === "STUDENT" && course.batchId !== studentBatchIdFor(user.id)) {
        throw new HandlerError("You do not have access to this course.", 403, "FORBIDDEN");
      }
      if (user.role === "GURU" && course.schoolId !== guruSchoolIdFor(user.id)) {
        throw new HandlerError("You do not have access to this course.", 403, "FORBIDDEN");
      }

      return ok(course);
    })
  ),

  http.post("/api/courses", async ({ request }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN"]);
      await withDelay(500);
      const body = (await request.json()) as Partial<Course>;
      if (!body.title || !body.batchId || !body.durationYears) {
        throw new HandlerError("Course title, batch and duration are required.", 400, "VALIDATION_ERROR");
      }
      const batch = db.batches.find((b) => b.id === body.batchId);
      if (!batch) throw new HandlerError("Selected batch was not found.", 400, "VALIDATION_ERROR");

      courseCounter += 1;
      const siblingCount = db.courses.filter((c) => c.batchId === batch.id).length;
      const newCourse: Course = {
        id: `course-${courseCounter}`,
        batchId: batch.id,
        schoolId: batch.schoolId,
        title: body.title,
        textOrBookName: body.textOrBookName ?? body.title,
        description: body.description ?? "",
        durationYears: body.durationYears,
        displayOrder: siblingCount + 1,
        coverImageUrl: body.coverImageUrl,
        status: body.status ?? "DRAFT",
        createdAt: new Date().toISOString().slice(0, 10),
      };
      db.courses.push(newCourse);
      return ok(newCourse, 201);
    })
  ),

  http.patch("/api/courses/:id", async ({ request, params }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN"]);
      await withDelay(500);
      const course = db.courses.find((c) => c.id === params.id);
      if (!course) throw new HandlerError("Course not found.", 404, "NOT_FOUND");
      const body = (await request.json()) as Partial<Course>;
      Object.assign(course, body);
      return ok(course);
    })
  ),

  http.patch("/api/courses/:id/status", async ({ request, params }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN"]);
      await withDelay();
      const course = db.courses.find((c) => c.id === params.id);
      if (!course) throw new HandlerError("Course not found.", 404, "NOT_FOUND");
      const body = (await request.json()) as { status: Course["status"] };
      course.status = body.status;
      return ok(course);
    })
  ),

  http.patch("/api/courses/reorder", async ({ request }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN"]);
      await withDelay();
      const body = (await request.json()) as { orderedIds: string[] };
      body.orderedIds.forEach((id, index) => {
        const course = db.courses.find((c) => c.id === id);
        if (course) course.displayOrder = index + 1;
      });
      return ok({ message: "Course order updated." });
    })
  ),

  http.post("/api/courses/from-videos", async ({ request }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN"]);
      await withDelay(600);
      const body = (await request.json()) as {
        batchId: string;
        title: string;
        textOrBookName?: string;
        description?: string;
        durationYears: number;
        selections: { videoId: string; title: string; sequence: number }[];
      };

      if (!body.title || !body.batchId || !body.selections?.length) {
        throw new HandlerError(
          "Course title, batch and at least one video selection are required.",
          400,
          "VALIDATION_ERROR"
        );
      }
      const batch = db.batches.find((b) => b.id === body.batchId);
      if (!batch) throw new HandlerError("Selected batch was not found.", 400, "VALIDATION_ERROR");

      courseCounter += 1;
      const siblingCount = db.courses.filter((c) => c.batchId === batch.id).length;
      const newCourse: Course = {
        id: `course-${courseCounter}`,
        batchId: batch.id,
        schoolId: batch.schoolId,
        title: body.title,
        textOrBookName: body.textOrBookName ?? body.title,
        description: body.description ?? "",
        durationYears: body.durationYears ?? 1,
        displayOrder: siblingCount + 1,
        status: "DRAFT",
        createdAt: new Date().toISOString().slice(0, 10),
      };
      db.courses.push(newCourse);

      const sorted = [...body.selections].sort((a, b) => a.sequence - b.sequence);
      const newClasses: Class[] = sorted.map((selection, index) => {
        const video = db.videos.find((v) => v.id === selection.videoId);
        if (!video) throw new HandlerError("One of the selected videos was not found.", 400, "VALIDATION_ERROR");
        classCounter += 1;
        video.usageCount += 1;
        return {
          id: `class-${classCounter}`,
          courseId: newCourse.id,
          classNumber: index + 1,
          title: selection.title || video.title,
          classDate: video.originalClassDate,
          description: video.description,
          youtubeVideoId: video.youtubeVideoId,
          durationMinutes: video.durationMinutes,
          displayOrder: index + 1,
          status: "PUBLISHED",
          sourceVideoId: video.id,
          createdAt: new Date().toISOString().slice(0, 10),
        };
      });
      db.classes.push(...newClasses);

      return ok({ course: newCourse, classes: newClasses }, 201);
    })
  ),
];
