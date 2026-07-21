import { http } from "msw";
import { db } from "@/mocks/data";
import type { GuruSchoolMapping, User } from "@/types";
import { HandlerError, guarded, ok, requireRole, toPublicUser, withDelay } from "./utils";

let guruCounter = db.users.filter((u) => u.role === "GURU").length;
let mappingCounter = db.guruSchoolMappings.length;

function activeMappingFor(guruId: string): GuruSchoolMapping | undefined {
  return db.guruSchoolMappings.find((m) => m.guruId === guruId && m.active);
}

function guruWithMapping(guru: User) {
  const mapping = activeMappingFor(guru.id);
  const school = mapping ? db.schools.find((s) => s.id === mapping.schoolId) : undefined;
  return {
    ...toPublicUser(guru),
    schoolId: school?.id ?? null,
    schoolName: school?.name ?? null,
  };
}

function hasActiveGuru(schoolId: string, excludeGuruId?: string): boolean {
  return db.guruSchoolMappings.some(
    (m) => m.schoolId === schoolId && m.active && m.guruId !== excludeGuruId
  );
}

export const guruHandlers = [
  http.get("/api/gurus", async ({ request }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN"]);
      await withDelay();
      const url = new URL(request.url);
      const gurus = db.users.filter((u) => u.role === "GURU");
      const schoolId = url.searchParams.get("schoolId");
      const status = url.searchParams.get("status");
      let enriched = gurus.map(guruWithMapping);
      if (schoolId) enriched = enriched.filter((g) => g.schoolId === schoolId);
      if (status) enriched = enriched.filter((g) => g.status === status);
      return ok(enriched);
    })
  ),

  http.get("/api/gurus/:id", async ({ request, params }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN"]);
      await withDelay();
      const guru = db.users.find((u) => u.id === params.id && u.role === "GURU");
      if (!guru) throw new HandlerError("Guru not found.", 404, "NOT_FOUND");
      return ok(guruWithMapping(guru));
    })
  ),

  http.post("/api/gurus", async ({ request }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN"]);
      await withDelay(500);
      const body = (await request.json()) as {
        fullName: string;
        email: string;
        mobileNumber: string;
        schoolId: string;
      };
      if (!body.fullName || !body.email || !body.mobileNumber || !body.schoolId) {
        throw new HandlerError("Full name, email, mobile number and school are required.", 400, "VALIDATION_ERROR");
      }
      if (db.users.some((u) => u.email.toLowerCase() === body.email.toLowerCase())) {
        throw new HandlerError("A user with this email already exists.", 400, "DUPLICATE_EMAIL");
      }
      const school = db.schools.find((s) => s.id === body.schoolId);
      if (!school) throw new HandlerError("Selected school was not found.", 400, "VALIDATION_ERROR");
      if (hasActiveGuru(school.id)) {
        throw new HandlerError(
          `${school.name} already has an active Guru assigned. Only one active Guru per school is allowed for this MVP.`,
          400,
          "GURU_LIMIT_REACHED"
        );
      }

      guruCounter += 1;
      const newGuru: User = {
        id: `user-guru-new-${guruCounter}`,
        role: "GURU",
        fullName: body.fullName,
        email: body.email,
        mobileNumber: body.mobileNumber,
        password: "password",
        status: "ACTIVE",
        createdAt: new Date().toISOString().slice(0, 10),
      };
      db.users.push(newGuru);

      mappingCounter += 1;
      db.guruSchoolMappings.push({
        id: `gsm-new-${mappingCounter}`,
        guruId: newGuru.id,
        schoolId: school.id,
        assignedDate: new Date().toISOString().slice(0, 10),
        active: true,
      });

      return ok(guruWithMapping(newGuru), 201);
    })
  ),

  http.patch("/api/gurus/:id", async ({ request, params }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN"]);
      await withDelay(500);
      const guru = db.users.find((u) => u.id === params.id && u.role === "GURU");
      if (!guru) throw new HandlerError("Guru not found.", 404, "NOT_FOUND");
      const body = (await request.json()) as Partial<User>;
      Object.assign(guru, body);
      return ok(guruWithMapping(guru));
    })
  ),

  http.patch("/api/gurus/:id/status", async ({ request, params }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN"]);
      await withDelay();
      const guru = db.users.find((u) => u.id === params.id && u.role === "GURU");
      if (!guru) throw new HandlerError("Guru not found.", 404, "NOT_FOUND");
      const body = (await request.json()) as { status: "ACTIVE" | "INACTIVE" };
      guru.status = body.status;
      if (body.status === "INACTIVE") {
        db.guruSchoolMappings.forEach((m) => {
          if (m.guruId === guru.id) m.active = false;
        });
      }
      return ok(guruWithMapping(guru));
    })
  ),

  http.patch("/api/gurus/:id/school", async ({ request, params }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN"]);
      await withDelay(500);
      const guru = db.users.find((u) => u.id === params.id && u.role === "GURU");
      if (!guru) throw new HandlerError("Guru not found.", 404, "NOT_FOUND");
      const body = (await request.json()) as { schoolId: string };
      const school = db.schools.find((s) => s.id === body.schoolId);
      if (!school) throw new HandlerError("Selected school was not found.", 400, "VALIDATION_ERROR");
      if (hasActiveGuru(school.id, guru.id)) {
        throw new HandlerError(
          `${school.name} already has an active Guru assigned. Only one active Guru per school is allowed for this MVP.`,
          400,
          "GURU_LIMIT_REACHED"
        );
      }

      db.guruSchoolMappings.forEach((m) => {
        if (m.guruId === guru.id) m.active = false;
      });
      mappingCounter += 1;
      db.guruSchoolMappings.push({
        id: `gsm-new-${mappingCounter}`,
        guruId: guru.id,
        schoolId: school.id,
        assignedDate: new Date().toISOString().slice(0, 10),
        active: true,
      });

      return ok(guruWithMapping(guru));
    })
  ),
];
