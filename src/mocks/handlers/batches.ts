import { http } from "msw";
import { db } from "@/mocks/data";
import type { Batch } from "@/types";
import { HandlerError, guarded, ok, requireRole, withDelay } from "./utils";

let batchCounter = db.batches.length;

function guruSchoolIdFor(guruId: string): string | null {
  const mapping = db.guruSchoolMappings.find((m) => m.guruId === guruId && m.active);
  return mapping?.schoolId ?? null;
}

export const batchHandlers = [
  http.get("/api/batches", async ({ request }) =>
    guarded(async () => {
      const user = requireRole(request, ["ADMIN", "GURU"]);
      await withDelay();
      const url = new URL(request.url);
      const schoolId = url.searchParams.get("schoolId");
      const status = url.searchParams.get("status");

      let result = [...db.batches];
      if (user.role === "GURU") {
        const scoped = guruSchoolIdFor(user.id);
        result = result.filter((b) => b.schoolId === scoped);
      }
      if (schoolId) result = result.filter((b) => b.schoolId === schoolId);
      if (status) result = result.filter((b) => b.status === status);
      return ok(result);
    })
  ),

  http.get("/api/batches/:id", async ({ request, params }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN", "GURU", "STUDENT"]);
      await withDelay();
      const batch = db.batches.find((b) => b.id === params.id);
      if (!batch) throw new HandlerError("Batch not found.", 404, "NOT_FOUND");
      return ok(batch);
    })
  ),

  http.post("/api/batches", async ({ request }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN"]);
      await withDelay(500);
      const body = (await request.json()) as Partial<Batch>;
      if (!body.name || !body.schoolId || !body.startDate || !body.endDate) {
        throw new HandlerError("Batch name, school, start date and end date are required.", 400, "VALIDATION_ERROR");
      }
      if (new Date(body.endDate) < new Date(body.startDate)) {
        throw new HandlerError("End date must not be before start date.", 400, "VALIDATION_ERROR");
      }
      batchCounter += 1;
      const newBatch: Batch = {
        id: `batch-${batchCounter}`,
        schoolId: body.schoolId,
        name: body.name,
        startYear: body.startYear ?? new Date(body.startDate).getFullYear(),
        endYear: body.endYear ?? new Date(body.endDate).getFullYear(),
        startDate: body.startDate,
        endDate: body.endDate,
        description: body.description ?? "",
        status: "ACTIVE",
        createdAt: new Date().toISOString().slice(0, 10),
      };
      db.batches.push(newBatch);
      return ok(newBatch, 201);
    })
  ),

  http.patch("/api/batches/:id", async ({ request, params }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN"]);
      await withDelay(500);
      const batch = db.batches.find((b) => b.id === params.id);
      if (!batch) throw new HandlerError("Batch not found.", 404, "NOT_FOUND");
      const body = (await request.json()) as Partial<Batch>;
      const startDate = body.startDate ?? batch.startDate;
      const endDate = body.endDate ?? batch.endDate;
      if (new Date(endDate) < new Date(startDate)) {
        throw new HandlerError("End date must not be before start date.", 400, "VALIDATION_ERROR");
      }
      Object.assign(batch, body);
      return ok(batch);
    })
  ),

  http.patch("/api/batches/:id/status", async ({ request, params }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN"]);
      await withDelay();
      const batch = db.batches.find((b) => b.id === params.id);
      if (!batch) throw new HandlerError("Batch not found.", 404, "NOT_FOUND");
      const body = (await request.json()) as { status: "ACTIVE" | "INACTIVE" };
      batch.status = body.status;
      return ok(batch);
    })
  ),
];
