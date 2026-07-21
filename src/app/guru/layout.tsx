"use client";

import { LayoutDashboard, Users, TrendingUp, MessageCircleQuestion, UserCircle } from "lucide-react";
import { RoleGuard } from "@/components/shared/role-guard";
import { AppShell } from "@/components/shared/app-shell";
import type { SidebarNavItem } from "@/components/shared/desktop-sidebar";

const GURU_NAV_ITEMS: SidebarNavItem[] = [
  { href: "/guru/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/guru/students", label: "Students", icon: Users },
  { href: "/guru/progress", label: "Progress", icon: TrendingUp },
  { href: "/guru/qna", label: "Q&A", icon: MessageCircleQuestion },
  { href: "/guru/profile", label: "Profile", icon: UserCircle },
];

export default function GuruLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard allowedRoles={["GURU"]}>
      <AppShell items={GURU_NAV_ITEMS} orgLabel="Vedanta Learning" roleLabel="Guru">
        {children}
      </AppShell>
    </RoleGuard>
  );
}
