import Link from "next/link";
import { PlayCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge, type StatusBadgeValue } from "@/components/shared/status-badge";
import { formatDate, formatDuration } from "@/lib/format";
import type { Class } from "@/types";

interface ClassCardProps {
  cls: Class;
  status: StatusBadgeValue;
}

export function ClassCard({ cls, status }: ClassCardProps) {
  return (
    <Card className="py-3">
      <CardContent className="flex items-center gap-3 px-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent text-base font-semibold text-accent-foreground">
          {cls.classNumber}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-base font-semibold text-foreground">{cls.title}</p>
          <p className="text-sm text-muted-foreground">
            {formatDate(cls.classDate)} &middot; {formatDuration(cls.durationMinutes)}
          </p>
          <div className="mt-1">
            <StatusBadge status={status} />
          </div>
        </div>
        <Button
          variant="outline"
          size="touch"
          aria-label={`Play class ${cls.classNumber}: ${cls.title}`}
          render={<Link href={`/student/classes/${cls.id}`} />}
        >
          <PlayCircle className="h-5 w-5" aria-hidden="true" />
          Play
        </Button>
      </CardContent>
    </Card>
  );
}
