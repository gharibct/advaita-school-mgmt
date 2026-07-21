import { RoleGuard } from "@/components/shared/role-guard";
import { MobileBottomNav } from "@/components/student/mobile-bottom-nav";

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard allowedRoles={["STUDENT"]}>
      <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col bg-background md:border-x md:border-border">
        <main className="flex-1 pb-4">{children}</main>
        <MobileBottomNav />
      </div>
    </RoleGuard>
  );
}
