import { http } from "msw";
import { db } from "@/mocks/data";
import type { Video } from "@/types";
import { HandlerError, guarded, ok, requireRole, withDelay } from "./utils";

let videoCounter = db.videos.length;

export const videoHandlers = [
  http.get("/api/videos", async ({ request }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN"]);
      await withDelay();
      const url = new URL(request.url);
      const search = url.searchParams.get("search")?.toLowerCase();
      const status = url.searchParams.get("status");
      let result = [...db.videos];
      if (search) result = result.filter((v) => v.title.toLowerCase().includes(search));
      if (status) result = result.filter((v) => v.status === status);
      return ok(result);
    })
  ),

  http.get("/api/videos/:id", async ({ request, params }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN"]);
      await withDelay();
      const video = db.videos.find((v) => v.id === params.id);
      if (!video) throw new HandlerError("Video not found.", 404, "NOT_FOUND");
      return ok(video);
    })
  ),

  http.get("/api/videos/:id/usage", async ({ request, params }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN"]);
      await withDelay();
      const usedIn = db.classes
        .filter((c) => c.sourceVideoId === params.id)
        .map((c) => {
          const course = db.courses.find((course) => course.id === c.courseId);
          return { classId: c.id, classTitle: c.title, courseId: c.courseId, courseTitle: course?.title ?? "" };
        });
      return ok(usedIn);
    })
  ),

  http.post("/api/videos", async ({ request }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN"]);
      await withDelay(500);
      const body = (await request.json()) as Partial<Video>;
      if (!body.title || !body.youtubeVideoId) {
        throw new HandlerError("Video title and YouTube video ID are required.", 400, "VALIDATION_ERROR");
      }
      videoCounter += 1;
      const newVideo: Video = {
        id: `video-${videoCounter}`,
        title: body.title,
        youtubeVideoId: body.youtubeVideoId,
        thumbnailUrl: body.thumbnailUrl,
        durationMinutes: body.durationMinutes ?? 45,
        originalClassDate: body.originalClassDate ?? new Date().toISOString().slice(0, 10),
        description: body.description ?? "",
        usageCount: 0,
        status: "ACTIVE",
        createdAt: new Date().toISOString().slice(0, 10),
      };
      db.videos.push(newVideo);
      return ok(newVideo, 201);
    })
  ),

  http.patch("/api/videos/:id", async ({ request, params }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN"]);
      await withDelay(500);
      const video = db.videos.find((v) => v.id === params.id);
      if (!video) throw new HandlerError("Video not found.", 404, "NOT_FOUND");
      const body = (await request.json()) as Partial<Video>;
      Object.assign(video, body);
      return ok(video);
    })
  ),
];
