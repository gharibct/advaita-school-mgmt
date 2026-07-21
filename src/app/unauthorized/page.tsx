"use client";

import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/stores/auth-store";

const ROLE_HOME: Record<string, string> = {
  STUDENT: "/student/home",
  GURU: "/guru/dashboard",
  ADMIN: "/admin/dashboard",
};

export default function UnauthorizedPage() {
  const user = useAuthStore((s) => s.user);
  const homeHref = user ? ROLE_HOME[user.role] ?? "/login" : "/login";

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-10 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
        <ShieldAlert className="h-8 w-8 text-destructive" aria-hidden="true" />
      </div>
      <h1 className="text-2xl font-semibold text-foreground">Access Not Allowed</h1>
      <p className="mt-2 max-w-sm text-base text-muted-foreground">
        You do not have permission to view this page. If you believe this is a mistake, please contact support.
      </p>
      <Button className="mt-6" size="touch" render={<Link href={homeHref} />}>
        Go to My Home
      </Button>
    </div>
  );
}
