import Link from "next/link";
import { BookOpen } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ProgressIndicator } from "@/components/shared/progress-indicator";
import { StatusBadge } from "@/components/shared/status-badge";
import type { Course, CourseCompletionStatus } from "@/types";

interface CourseCardProps {
  course: Course;
  total: number;
  completed: number;
  percentage: number;
  completionStatus: CourseCompletionStatus;
}

export function CourseCard({ course, total, completed, percentage, completionStatus }: CourseCardProps) {
  return (
    <Card className="py-3.5">
      <CardContent className="space-y-2.5 px-4">
        <div className="flex gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent">
            <BookOpen className="h-6 w-6 text-accent-foreground" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <p className="truncate text-base font-semibold text-foreground">{course.title}</p>
              <StatusBadge status={completionStatus} />
            </div>
            <p className="text-sm text-muted-foreground">
              {completed} of {total} classes completed
            </p>
          </div>
        </div>
        <ProgressIndicator percentage={percentage} label="Course progress" />
        <Button size="touch" className="w-full" render={<Link href={`/student/courses/${course.id}`} />}>
          Continue
        </Button>
      </CardContent>
    </Card>
  );
}
