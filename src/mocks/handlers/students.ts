import { http } from "msw";
import { db } from "@/mocks/data";
import type { StudentBatchMapping, User } from "@/types";
import { HandlerError, guarded, ok, requireRole, toPublicUser, withDelay } from "./utils";

let studentCounter = db.users.filter((u) => u.role === "STUDENT").length;
let mappingCounter = db.studentBatchMappings.length;

function guruSchoolIdFor(guruId: string): string | null {
  const mapping = db.guruSchoolMappings.find((m) => m.guruId === guruId && m.active);
  return mapping?.schoolId ?? null;
}

function activeMappingFor(studentId: string): StudentBatchMapping | undefined {
  return db.studentBatchMappings.find((m) => m.studentId === studentId && m.active);
}

function studentWithMapping(student: User) {
  const mapping = activeMappingFor(student.id);
  const batch = mapping ? db.batches.find((b) => b.id === mapping.batchId) : undefined;
  const school = batch ? db.schools.find((s) => s.id === batch.schoolId) : undefined;
  return {
    ...toPublicUser(student),
    batchId: batch?.id ?? null,
    batchName: batch?.name ?? null,
    schoolId: school?.id ?? null,
    schoolName: school?.name ?? null,
  };
}

export const studentHandlers = [
  http.get("/api/students", async ({ request }) =>
    guarded(async () => {
      const user = requireRole(request, ["ADMIN", "GURU"]);
      await withDelay();
      const url = new URL(request.url);
      const studentUsers = db.users.filter((u) => u.role === "STUDENT");
      let enriched = studentUsers.map(studentWithMapping);

      if (user.role === "GURU") {
        const schoolId = guruSchoolIdFor(user.id);
        enriched = enriched.filter((s) => s.schoolId === schoolId);
      }

      const schoolId = url.searchParams.get("schoolId");
      if (schoolId) enriched = enriched.filter((s) => s.schoolId === schoolId);
      const batchId = url.searchParams.get("batchId");
      if (batchId) enriched = enriched.filter((s) => s.batchId === batchId);
      const status = url.searchParams.get("status");
      if (status) enriched = enriched.filter((s) => s.status === status);
      const search = url.searchParams.get("search")?.toLowerCase();
      if (search) {
        enriched = enriched.filter(
          (s) => s.fullName.toLowerCase().includes(search) || s.email.toLowerCase().includes(search)
        );
      }

      return ok(enriched);
    })
  ),

  http.get("/api/students/:id", async ({ request, params }) =>
    guarded(async () => {
      const user = requireRole(request, ["ADMIN", "GURU"]);
      await withDelay();
      const student = db.users.find((u) => u.id === params.id && u.role === "STUDENT");
      if (!student) throw new HandlerError("Student not found.", 404, "NOT_FOUND");
      const enriched = studentWithMapping(student);
      if (user.role === "GURU" && enriched.schoolId !== guruSchoolIdFor(user.id)) {
        throw new HandlerError("You do not have access to this student.", 403, "FORBIDDEN");
      }
      return ok(enriched);
    })
  ),

  http.post("/api/students", async ({ request }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN"]);
      await withDelay(500);
      const body = (await request.json()) as {
        fullName: string;
        email: string;
        mobileNumber: string;
        dateOfBirth?: string;
        batchId: string;
      };
      if (!body.fullName || !body.email || !body.mobileNumber || !body.batchId) {
        throw new HandlerError(
          "Full name, email, mobile number and batch are required.",
          400,
          "VALIDATION_ERROR"
        );
      }
      if (db.users.some((u) => u.email.toLowerCase() === body.email.toLowerCase())) {
        throw new HandlerError("A user with this email already exists.", 400, "DUPLICATE_EMAIL");
      }
      const batch = db.batches.find((b) => b.id === body.batchId);
      if (!batch) throw new HandlerError("Selected batch was not found.", 400, "VALIDATION_ERROR");

      studentCounter += 1;
      const newStudent: User = {
        id: `user-student-new-${studentCounter}`,
        role: "STUDENT",
        fullName: body.fullName,
        email: body.email,
        mobileNumber: body.mobileNumber,
        password: "password",
        status: "ACTIVE",
        dateOfBirth: body.dateOfBirth,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      db.users.push(newStudent);

      mappingCounter += 1;
      db.studentBatchMappings.push({
        id: `sbm-new-${mappingCounter}`,
        studentId: newStudent.id,
        batchId: batch.id,
        schoolId: batch.schoolId,
        assignedDate: new Date().toISOString().slice(0, 10),
        active: true,
      });

      return ok(studentWithMapping(newStudent), 201);
    })
  ),

  http.patch("/api/students/:id", async ({ request, params }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN"]);
      await withDelay(500);
      const student = db.users.find((u) => u.id === params.id && u.role === "STUDENT");
      if (!student) throw new HandlerError("Student not found.", 404, "NOT_FOUND");
      const body = (await request.json()) as Partial<User>;
      Object.assign(student, body);
      return ok(studentWithMapping(student));
    })
  ),

  http.patch("/api/students/:id/status", async ({ request, params }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN"]);
      await withDelay();
      const student = db.users.find((u) => u.id === params.id && u.role === "STUDENT");
      if (!student) throw new HandlerError("Student not found.", 404, "NOT_FOUND");
      const body = (await request.json()) as { status: "ACTIVE" | "INACTIVE" };
      student.status = body.status;
      return ok(studentWithMapping(student));
    })
  ),

  http.post("/api/students/:id/reset-password", async ({ request, params }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN"]);
      await withDelay(500);
      const student = db.users.find((u) => u.id === params.id && u.role === "STUDENT");
      if (!student) throw new HandlerError("Student not found.", 404, "NOT_FOUND");
      student.password = "password";
      return ok({ message: `Password reset for ${student.fullName}. Temporary password: password` });
    })
  ),

  http.patch("/api/students/:id/batch", async ({ request, params }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN"]);
      await withDelay(500);
      const student = db.users.find((u) => u.id === params.id && u.role === "STUDENT");
      if (!student) throw new HandlerError("Student not found.", 404, "NOT_FOUND");
      const body = (await request.json()) as { batchId: string };
      const batch = db.batches.find((b) => b.id === body.batchId);
      if (!batch) throw new HandlerError("Selected batch was not found.", 400, "VALIDATION_ERROR");

      db.studentBatchMappings.forEach((m) => {
        if (m.studentId === student.id) m.active = false;
      });
      mappingCounter += 1;
      db.studentBatchMappings.push({
        id: `sbm-new-${mappingCounter}`,
        studentId: student.id,
        batchId: batch.id,
        schoolId: batch.schoolId,
        assignedDate: new Date().toISOString().slice(0, 10),
        active: true,
      });

      return ok(studentWithMapping(student));
    })
  ),
];
