import { http } from "msw";
import { db } from "@/mocks/data";
import type { School } from "@/types";
import { HandlerError, guarded, ok, requireRole, withDelay } from "./utils";

let schoolCounter = db.schools.length;

export const schoolHandlers = [
  http.get("/api/schools", async ({ request }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN", "GURU"]);
      await withDelay();
      const url = new URL(request.url);
      const status = url.searchParams.get("status");
      let result = [...db.schools];
      if (status) result = result.filter((s) => s.status === status);
      return ok(result);
    })
  ),

  http.get("/api/schools/:id", async ({ request, params }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN", "GURU", "STUDENT"]);
      await withDelay();
      const school = db.schools.find((s) => s.id === params.id);
      if (!school) throw new HandlerError("School not found.", 404, "NOT_FOUND");
      return ok(school);
    })
  ),

  http.post("/api/schools", async ({ request }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN"]);
      await withDelay(500);
      const body = (await request.json()) as Partial<School>;
      if (!body.name || !body.shortName) {
        throw new HandlerError("School name and short name are required.", 400, "VALIDATION_ERROR");
      }
      schoolCounter += 1;
      const newSchool: School = {
        id: `school-${schoolCounter}`,
        name: body.name,
        shortName: body.shortName,
        description: body.description ?? "",
        location: body.location ?? "",
        contactEmail: body.contactEmail ?? "",
        contactPhone: body.contactPhone ?? "",
        status: "ACTIVE",
        createdAt: new Date().toISOString().slice(0, 10),
      };
      db.schools.push(newSchool);
      return ok(newSchool, 201);
    })
  ),

  http.patch("/api/schools/:id", async ({ request, params }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN"]);
      await withDelay(500);
      const school = db.schools.find((s) => s.id === params.id);
      if (!school) throw new HandlerError("School not found.", 404, "NOT_FOUND");
      const body = (await request.json()) as Partial<School>;
      Object.assign(school, body);
      return ok(school);
    })
  ),

  http.patch("/api/schools/:id/status", async ({ request, params }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN"]);
      await withDelay();
      const school = db.schools.find((s) => s.id === params.id);
      if (!school) throw new HandlerError("School not found.", 404, "NOT_FOUND");
      const body = (await request.json()) as { status: "ACTIVE" | "INACTIVE" };
      school.status = body.status;
      return ok(school);
    })
  ),
];
