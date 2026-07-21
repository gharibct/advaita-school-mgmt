"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { LogOut, HelpCircle, KeyRound, Type } from "lucide-react";
import { AppHeader } from "@/components/shared/app-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getInitials } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";
import { useUiStore } from "@/stores/ui-store";
import { useStudentDashboard } from "@/features/reports/dashboard-hooks";
import type { FontSizePreference } from "@/types";

export default function StudentProfilePage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const clearSession = useAuthStore((s) => s.clearSession);
  const fontSize = useUiStore((s) => s.fontSize);
  const setFontSize = useUiStore((s) => s.setFontSize);
  const { data, isLoading } = useStudentDashboard();

  function handleLogout() {
    clearSession();
    router.replace("/login");
  }

  return (
    <div>
      <AppHeader title="Profile" />
      <div className="space-y-5 px-4 py-4">
        <div className="flex flex-col items-center gap-2 py-2 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-2xl font-semibold text-primary">
            {user ? getInitials(user.fullName) : ""}
          </div>
          <p className="text-xl font-semibold text-foreground">{user?.fullName}</p>
          {isLoading ? (
            <Skeleton className="h-5 w-48" />
          ) : (
            <p className="text-sm text-muted-foreground">
              {data?.school?.name} &middot; {data?.batch?.name}
            </p>
          )}
        </div>

        <Card className="py-2">
          <CardContent className="divide-y divide-border px-0">
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-sm text-muted-foreground">Email</span>
              <span className="text-sm font-medium text-foreground">{user?.email}</span>
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-sm text-muted-foreground">Mobile Number</span>
              <span className="text-sm font-medium text-foreground">{user?.mobileNumber}</span>
            </div>
          </CardContent>
        </Card>

        <div>
          <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-foreground">
            <Type className="h-4 w-4" aria-hidden="true" />
            Text Size
          </p>
          <div className="flex gap-2" role="group" aria-label="Text size preference">
            {(["STANDARD", "LARGE"] as FontSizePreference[]).map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setFontSize(size)}
                aria-pressed={fontSize === size}
                className={cn(
                  "min-h-11 flex-1 rounded-lg border px-4 text-sm font-medium transition-colors",
                  fontSize === size
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-foreground hover:bg-muted"
                )}
              >
                {size === "STANDARD" ? "Standard" : "Large"}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Button variant="outline" size="touch" className="w-full justify-start" render={<Link href="/change-password" />}>
            <KeyRound className="h-5 w-5" aria-hidden="true" />
            Change Password
          </Button>
          <Button variant="outline" size="touch" className="w-full justify-start" render={<a href="mailto:support@example.org" />}>
            <HelpCircle className="h-5 w-5" aria-hidden="true" />
            Help &amp; Contact Support
          </Button>
          <Button variant="destructive" size="touch" className="w-full justify-start" onClick={handleLogout}>
            <LogOut className="h-5 w-5" aria-hidden="true" />
            Logout
          </Button>
        </div>
      </div>
    </div>
  );
}
