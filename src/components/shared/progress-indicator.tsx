import { Progress as ProgressPrimitive } from "@base-ui/react/progress";
import { cn } from "@/lib/utils";

interface ProgressIndicatorProps {
  percentage: number;
  label?: string;
  hideLabel?: boolean;
  size?: "sm" | "md";
  className?: string;
}

export function ProgressIndicator({
  percentage,
  label,
  hideLabel = false,
  size = "md",
  className,
}: ProgressIndicatorProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(percentage)));
  return (
    <ProgressPrimitive.Root
      value={clamped}
      aria-label={`${label ?? "Progress"}: ${clamped} percent complete`}
      className={cn("w-full", className)}
    >
      {hideLabel ? null : (
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="text-sm font-medium text-muted-foreground">{label ?? "Progress"}</span>
          <span className="text-base font-semibold text-foreground" aria-hidden="true">
            {clamped}%
          </span>
        </div>
      )}
      <ProgressPrimitive.Track
        className={cn(
          "relative flex w-full items-center overflow-hidden rounded-full bg-muted",
          size === "sm" ? "h-2.5" : "h-3.5"
        )}
      >
        <ProgressPrimitive.Indicator className="h-full rounded-full bg-primary transition-all" />
      </ProgressPrimitive.Track>
    </ProgressPrimitive.Root>
  );
}
