import { cn } from "@/lib/utils";

export type StatusBadgeValue =
  | "NOT_STARTED"
  | "IN_PROGRESS"
  | "WATCHED"
  | "ATTENDED_IN_PERSON"
  | "COMPLETED"
  | "OPEN"
  | "ANSWERED"
  | "CLOSED"
  | "ACTIVE"
  | "INACTIVE"
  | "DRAFT"
  | "PUBLISHED"
  | "ARCHIVED"
  | "PUBLIC"
  | "PRIVATE";

const STATUS_CONFIG: Record<StatusBadgeValue, { label: string; className: string }> = {
  NOT_STARTED: { label: "Not Started", className: "bg-muted text-muted-foreground" },
  IN_PROGRESS: { label: "In Progress", className: "bg-warning/20 text-warning-foreground border border-warning/40" },
  WATCHED: { label: "Watched", className: "bg-accent text-accent-foreground border border-accent" },
  ATTENDED_IN_PERSON: { label: "Attended in Person", className: "bg-success/15 text-success border border-success/30" },
  COMPLETED: { label: "Completed", className: "bg-success/15 text-success border border-success/30" },
  OPEN: { label: "Open", className: "bg-warning/20 text-warning-foreground border border-warning/40" },
  ANSWERED: { label: "Answered", className: "bg-success/15 text-success border border-success/30" },
  CLOSED: { label: "Closed", className: "bg-muted text-muted-foreground" },
  ACTIVE: { label: "Active", className: "bg-success/15 text-success border border-success/30" },
  INACTIVE: { label: "Inactive", className: "bg-muted text-muted-foreground" },
  DRAFT: { label: "Draft", className: "bg-muted text-muted-foreground" },
  PUBLISHED: { label: "Published", className: "bg-success/15 text-success border border-success/30" },
  ARCHIVED: { label: "Archived", className: "bg-muted text-muted-foreground" },
  PUBLIC: { label: "Public", className: "bg-accent text-accent-foreground border border-accent" },
  PRIVATE: { label: "Private", className: "bg-muted text-muted-foreground" },
};

interface StatusBadgeProps {
  status: StatusBadgeValue;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-sm font-medium whitespace-nowrap",
        config.className,
        className
      )}
    >
      {config.label}
    </span>
  );
}
