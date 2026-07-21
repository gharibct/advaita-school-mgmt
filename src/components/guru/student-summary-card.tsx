import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { ProgressIndicator } from "@/components/shared/progress-indicator";
import { getInitials, formatDate } from "@/lib/format";
import type { GuruStudentProgressRow } from "@/features/progress/hooks";

interface StudentSummaryCardProps {
  row: GuruStudentProgressRow;
}

export function StudentSummaryCard({ row }: StudentSummaryCardProps) {
  return (
    <Link href={`/guru/progress/${row.student.id}`}>
      <Card className="py-4 transition-colors hover:bg-muted/40">
        <CardContent className="flex items-center gap-3 px-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
            {getInitials(row.student.fullName)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-base font-semibold text-foreground">{row.student.fullName}</p>
            <p className="truncate text-sm text-muted-foreground">{row.batchName}</p>
            <p className="text-sm text-muted-foreground">
              Watched {row.watched} &middot; Attended {row.attendedInPerson} &middot; Pending {row.pending}
            </p>
            {row.lastActivityDate ? (
              <p className="text-sm text-muted-foreground">Last activity: {formatDate(row.lastActivityDate)}</p>
            ) : null}
          </div>
          <div className="w-24 shrink-0 text-center">
            <p className="text-lg font-semibold text-foreground tabular-nums">{row.percentage}%</p>
            <ProgressIndicator percentage={row.percentage} hideLabel size="sm" />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
