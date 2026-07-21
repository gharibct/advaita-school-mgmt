"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { LogOut, KeyRound } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getInitials } from "@/lib/format";
import { useAuthStore } from "@/stores/auth-store";
import { useGuruDashboard } from "@/features/reports/dashboard-hooks";

export default function GuruProfilePage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const clearSession = useAuthStore((s) => s.clearSession);
  const { data } = useGuruDashboard();

  function handleLogout() {
    clearSession();
    router.replace("/login");
  }

  return (
    <div className="max-w-lg space-y-6">
      <div className="flex items-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-xl font-semibold text-primary">
          {user ? getInitials(user.fullName) : ""}
        </div>
        <div>
          <h2 className="text-2xl font-semibold text-foreground">{user?.fullName}</h2>
          <p className="text-sm text-muted-foreground">{data?.school?.name ?? "Guru"}</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Contact Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>
            <span className="text-muted-foreground">Email: </span>
            <span className="font-medium text-foreground">{user?.email}</span>
          </p>
          <p>
            <span className="text-muted-foreground">Mobile: </span>
            <span className="font-medium text-foreground">{user?.mobileNumber}</span>
          </p>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-2">
        <Button variant="outline" render={<Link href="/change-password" />}>
          <KeyRound className="h-4 w-4" />
          Change Password
        </Button>
        <Button variant="destructive" onClick={handleLogout}>
          <LogOut className="h-4 w-4" />
          Logout
        </Button>
      </div>
    </div>
  );
}
