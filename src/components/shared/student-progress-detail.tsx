"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/shared/error-state";
import { ProgressIndicator } from "@/components/shared/progress-indicator";
import { StatusBadge } from "@/components/shared/status-badge";
import { getInitials, formatDate, formatDuration } from "@/lib/format";
import { useStudentProgress } from "@/features/progress/hooks";

interface StudentProgressDetailProps {
  studentId: string;
  backHref: string;
  backLabel: string;
}

export function StudentProgressDetail({ studentId, backHref, backLabel }: StudentProgressDetailProps) {
  const { data, isLoading, isError, refetch } = useStudentProgress(studentId);

  if (isLoading) {
    return <Skeleton className="h-96 w-full rounded-xl" />;
  }
  if (isError || !data) {
    return <ErrorState onRetry={() => refetch()} />;
  }

  return (
    <div className="space-y-6">
      <Link
        href={backHref}
        className="inline-flex min-h-9 items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {backLabel}
      </Link>

      <div className="flex items-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-xl font-semibold text-primary">
          {getInitials(data.student.fullName)}
        </div>
        <div>
          <h2 className="text-2xl font-semibold text-foreground">{data.student.fullName}</h2>
          <p className="text-sm text-muted-foreground">
            {data.school?.name} &middot; {data.batch?.name}
          </p>
          <p className="text-sm text-muted-foreground">
            {data.student.email} &middot; {data.student.mobileNumber}
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Overall Completion</CardTitle>
        </CardHeader>
        <CardContent>
          <ProgressIndicator percentage={data.overallPercentage} label="Overall completion" />
          <p className="mt-2 text-sm text-muted-foreground">
            {data.completedClasses} of {data.totalClasses} classes completed across all courses.
          </p>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-foreground">Course-wise Progress</h3>
        {data.courseSummaries.length === 0 ? (
          <p className="text-sm text-muted-foreground">No published courses in this batch yet.</p>
        ) : (
          data.courseSummaries.map((summary) => (
            <Card key={summary.course.id}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>{summary.course.title}</span>
                  <span className="text-sm font-normal text-muted-foreground">
                    Watched {summary.watched} &middot; Attended {summary.attendedInPerson} &middot; Pending{" "}
                    {summary.notStarted}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <ProgressIndicator percentage={summary.percentage} label="Course progress" size="sm" />
                {summary.classes ? (
                  <div className="divide-y divide-border rounded-lg border border-border">
                    {summary.classes.map(({ class: cls, status }) => (
                      <div key={cls.id} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                        <div className="min-w-0">
                          <p className="truncate font-medium text-foreground">
                            {cls.classNumber}. {cls.title}
                          </p>
                          <p className="text-muted-foreground">
                            {formatDate(cls.classDate)} &middot; {formatDuration(cls.durationMinutes)}
                          </p>
                        </div>
                        <StatusBadge status={status} />
                      </div>
                    ))}
                  </div>
                ) : null}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
