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
    <Card className="py-4">
      <CardContent className="flex gap-3 px-4">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-accent">
          <BookOpen className="h-7 w-7 text-accent-foreground" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-base font-semibold text-foreground">{course.title}</p>
              <p className="truncate text-sm text-muted-foreground">{course.textOrBookName}</p>
            </div>
            <StatusBadge status={completionStatus} />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {completed} of {total} classes completed
          </p>
        </div>
      </CardContent>
      <CardContent className="px-4">
        <ProgressIndicator percentage={percentage} label="Course progress" size="sm" />
      </CardContent>
      <CardContent className="px-4">
        <Button size="touch" className="w-full" render={<Link href={`/student/courses/${course.id}`} />}>
          Continue
        </Button>
      </CardContent>
    </Card>
  );
}
