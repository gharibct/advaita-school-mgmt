"use client";

import {
  LayoutDashboard,
  School,
  CalendarRange,
  BookOpen,
  PlayCircle,
  Video,
  Users,
  GraduationCap,
  MessageCircleQuestion,
  BarChart3,
  ClipboardList,
  Settings,
} from "lucide-react";
import { RoleGuard } from "@/components/shared/role-guard";
import { AppShell } from "@/components/shared/app-shell";
import type { SidebarNavItem } from "@/components/shared/desktop-sidebar";

const ADMIN_NAV_ITEMS: SidebarNavItem[] = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/schools", label: "Schools", icon: School },
  { href: "/admin/batches", label: "Batches", icon: CalendarRange },
  { href: "/admin/courses", label: "Courses", icon: BookOpen },
  { href: "/admin/classes", label: "Classes", icon: PlayCircle },
  { href: "/admin/videos", label: "Videos", icon: Video },
  { href: "/admin/students", label: "Students", icon: Users },
  { href: "/admin/gurus", label: "Gurus", icon: GraduationCap },
  { href: "/admin/qna", label: "Q&A", icon: MessageCircleQuestion },
  { href: "/admin/reports", label: "Reports", icon: BarChart3 },
  { href: "/admin/audit", label: "Audit", icon: ClipboardList },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard allowedRoles={["ADMIN"]}>
      <AppShell items={ADMIN_NAV_ITEMS} orgLabel="Vedanta Learning" roleLabel="Admin">
        {children}
      </AppShell>
    </RoleGuard>
  );
}
