"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { DesktopSidebar, type SidebarNavItem } from "@/components/shared/desktop-sidebar";
import { useAuthStore } from "@/stores/auth-store";
import { cn } from "@/lib/utils";

interface AppShellProps {
  items: SidebarNavItem[];
  orgLabel: string;
  roleLabel: string;
  children: React.ReactNode;
}

export function AppShell({ items, orgLabel, roleLabel, children }: AppShellProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const clearSession = useAuthStore((s) => s.clearSession);

  const currentItem = items.find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`));

  function handleLogout() {
    clearSession();
    router.replace("/login");
  }

  return (
    <div className="flex min-h-dvh bg-background">
      <DesktopSidebar items={items} orgLabel={orgLabel} roleLabel={roleLabel} />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center gap-3 border-b border-border bg-background px-4 md:px-6">
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label="Open navigation menu"
            onClick={() => setMobileNavOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </Button>
          <h1 className="min-w-0 flex-1 truncate text-lg font-semibold text-foreground">
            {currentItem?.label ?? orgLabel}
          </h1>
          <div className="hidden items-center gap-3 md:flex">
            <span className="text-sm text-muted-foreground">{user?.fullName}</span>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </header>
        <main className="flex-1 overflow-x-hidden p-4 md:p-6">{children}</main>
      </div>

      <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <SheetContent side="left" className="w-72">
          <SheetHeader>
            <SheetTitle>{orgLabel}</SheetTitle>
          </SheetHeader>
          <nav aria-label="Primary" className="flex flex-col gap-1 px-2">
            {items.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileNavOpen(false)}
                  className={cn(
                    "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium",
                    isActive ? "bg-accent text-accent-foreground" : "text-foreground hover:bg-muted"
                  )}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
            <Button variant="outline" className="mt-3 justify-start" onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </nav>
        </SheetContent>
      </Sheet>
    </div>
  );
}
