import { HttpResponse, delay } from "msw";
import type { UserRole } from "@/types";
import { db } from "@/mocks/data";

export class HandlerError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function ok<T>(data: T, status = 200) {
  return HttpResponse.json({ data }, { status });
}

export function fail(message: string, status: number, code?: string) {
  return HttpResponse.json({ error: { message, code } }, { status });
}

export async function withDelay(ms = 350) {
  await delay(ms);
}

export function getAuthUser(request: Request) {
  const header = request.headers.get("authorization");
  const token = header?.replace(/^Bearer\s+/i, "");
  if (!token) return null;
  return db.users.find((u) => u.id === token) ?? null;
}

export function requireAuth(request: Request) {
  const user = getAuthUser(request);
  if (!user) {
    throw new HandlerError("You must be logged in to continue.", 401, "UNAUTHENTICATED");
  }
  if (user.status === "INACTIVE") {
    throw new HandlerError("This account has been deactivated.", 401, "ACCOUNT_INACTIVE");
  }
  return user;
}

export function requireRole(request: Request, roles: UserRole[]) {
  const user = requireAuth(request);
  if (!roles.includes(user.role)) {
    throw new HandlerError(
      "You do not have permission to perform this action.",
      403,
      "FORBIDDEN"
    );
  }
  return user;
}

export function toPublicUser<T extends { password: string }>(user: T): Omit<T, "password"> {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { password, ...rest } = user;
  return rest;
}

export async function guarded(fn: () => Promise<Response> | Response): Promise<Response> {
  try {
    return await fn();
  } catch (err) {
    if (err instanceof HandlerError) {
      return fail(err.message, err.status, err.code);
    }
    console.error(err);
    return fail("Unexpected error occurred.", 500, "INTERNAL_ERROR");
  }
}
