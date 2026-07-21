"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface AppHeaderProps {
  title: string;
  showBack?: boolean;
  onBack?: () => void;
  rightSlot?: React.ReactNode;
  className?: string;
}

export function AppHeader({ title, showBack = false, onBack, rightSlot, className }: AppHeaderProps) {
  const router = useRouter();

  return (
    <header
      className={cn(
        "sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-border bg-background/95 px-3 backdrop-blur supports-backdrop-filter:bg-background/80",
        className
      )}
    >
      {showBack ? (
        <Button
          variant="ghost"
          size="touch-icon"
          aria-label="Go back"
          onClick={() => (onBack ? onBack() : router.back())}
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
      ) : null}
      <h1 className="min-w-0 flex-1 truncate text-lg font-semibold text-foreground">{title}</h1>
      {rightSlot ? <div className="flex shrink-0 items-center gap-1">{rightSlot}</div> : null}
    </header>
  );
}
