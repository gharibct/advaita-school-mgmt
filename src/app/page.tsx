"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";

const ROLE_HOME: Record<string, string> = {
  STUDENT: "/student/home",
  GURU: "/guru/dashboard",
  ADMIN: "/admin/dashboard",
};

export default function Home() {
  const router = useRouter();
  const hasHydrated = useAuthStore((s) => s.hasHydrated);
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    if (!hasHydrated) return;
    router.replace(user ? ROLE_HOME[user.role] : "/login");
  }, [hasHydrated, user, router]);

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background">
      <p className="text-muted-foreground">Loading Vedanta Learning...</p>
    </div>
  );
}
