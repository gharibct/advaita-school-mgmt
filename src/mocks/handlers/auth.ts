import { http } from "msw";
import { db } from "@/mocks/data";
import { HandlerError, fail, guarded, ok, requireAuth, toPublicUser, withDelay } from "./utils";

interface LoginBody {
  identifier: string;
  password: string;
}

interface ForgotPasswordBody {
  identifier: string;
}

interface ChangePasswordBody {
  currentPassword: string;
  newPassword: string;
}

export const authHandlers = [
  http.post("/api/auth/login", async ({ request }) =>
    guarded(async () => {
      await withDelay();
      const body = (await request.json()) as LoginBody;
      const identifier = body.identifier?.trim().toLowerCase();

      const user = db.users.find(
        (u) =>
          u.email.toLowerCase() === identifier || u.mobileNumber.replace(/\s+/g, "") === identifier?.replace(/\s+/g, "")
      );

      if (!user || user.password !== body.password) {
        return fail("Incorrect email/mobile number or password.", 401, "INVALID_CREDENTIALS");
      }
      if (user.status === "INACTIVE") {
        return fail("This account has been deactivated. Please contact support.", 401, "ACCOUNT_INACTIVE");
      }

      return ok({ user: toPublicUser(user), token: user.id });
    })
  ),

  http.get("/api/auth/me", async ({ request }) =>
    guarded(async () => {
      const user = requireAuth(request);
      return ok({ user: toPublicUser(user) });
    })
  ),

  http.post("/api/auth/forgot-password", async ({ request }) =>
    guarded(async () => {
      await withDelay(500);
      const body = (await request.json()) as ForgotPasswordBody;
      if (!body.identifier || body.identifier.trim().length < 3) {
        return fail("Please enter a valid email or mobile number.", 400, "VALIDATION_ERROR");
      }
      return ok({
        message: "If an account exists for this email or mobile number, password reset instructions have been sent.",
      });
    })
  ),

  http.post("/api/auth/change-password", async ({ request }) =>
    guarded(async () => {
      const user = requireAuth(request);
      await withDelay(500);
      const body = (await request.json()) as ChangePasswordBody;

      if (user.password !== body.currentPassword) {
        throw new HandlerError("Current password is incorrect.", 400, "INVALID_CURRENT_PASSWORD");
      }
      if (!body.newPassword || body.newPassword.length < 6) {
        throw new HandlerError("New password must be at least 6 characters.", 400, "VALIDATION_ERROR");
      }

      user.password = body.newPassword;
      return ok({ message: "Password updated successfully." });
    })
  ),
];
