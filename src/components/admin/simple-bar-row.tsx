interface SimpleBarRowProps {
  label: string;
  value: number;
  maxValue: number;
  displayValue?: string;
}

export function SimpleBarRow({ label, value, maxValue, displayValue }: SimpleBarRowProps) {
  const percentage = maxValue === 0 ? 0 : Math.min(100, Math.round((value / maxValue) * 100));
  return (
    <div>
      <div className="mb-1 flex items-center justify-between gap-2 text-sm">
        <span className="truncate text-foreground">{label}</span>
        <span className="shrink-0 font-medium text-foreground tabular-nums">{displayValue ?? value}</span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-primary" style={{ width: `${percentage}%` }} />
      </div>
    </div>
  );
}
