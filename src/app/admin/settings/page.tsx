"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/stores/ui-store";
import type { FontSizePreference } from "@/types";

export default function AdminSettingsPage() {
  const fontSize = useUiStore((s) => s.fontSize);
  const setFontSize = useUiStore((s) => s.setFontSize);

  return (
    <div className="max-w-lg space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-foreground">Settings</h2>
        <p className="text-sm text-muted-foreground">Prototype-level preferences for this session.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Organization</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1 text-sm">
          <p>
            <span className="text-muted-foreground">Application: </span>
            <span className="font-medium text-foreground">Vedanta Learning</span>
          </p>
          <p>
            <span className="text-muted-foreground">Organization: </span>
            <span className="font-medium text-foreground">Vedanta Study Centre</span>
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Text Size</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2" role="group" aria-label="Text size preference">
            {(["STANDARD", "LARGE"] as FontSizePreference[]).map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setFontSize(size)}
                aria-pressed={fontSize === size}
                className={cn(
                  "min-h-10 flex-1 rounded-lg border px-4 text-sm font-medium transition-colors",
                  fontSize === size
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-foreground hover:bg-muted"
                )}
              >
                {size === "STANDARD" ? "Standard" : "Large"}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
