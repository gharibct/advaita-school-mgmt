"use client";

import { use } from "react";
import { BookOpen } from "lucide-react";
import { AppHeader } from "@/components/shared/app-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { ProgressIndicator } from "@/components/shared/progress-indicator";
import { Skeleton } from "@/components/ui/skeleton";
import { ClassCard } from "@/components/student/class-card";
import { useCourse } from "@/features/courses/hooks";
import { useClasses } from "@/features/classes/hooks";
import { useSchool } from "@/features/schools/hooks";
import { useBatch } from "@/features/batches/hooks";

export default function StudentCourseDetailsPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = use(params);
  const course = useCourse(courseId);
  const classes = useClasses(courseId);
  const school = useSchool(course.data?.schoolId);
  const batch = useBatch(course.data?.batchId);

  const isLoading = course.isLoading || classes.isLoading;
  const isError = course.isError || classes.isError;

  const summary = classes.data?.length
    ? (() => {
        const total = classes.data.length;
        const completed = classes.data.filter((c) => c.progressStatus && c.progressStatus !== "NOT_STARTED").length;
        const percentage = Math.round((completed / total) * 100);
        return { total, completed, notStarted: total - completed, percentage };
      })()
    : null;

  return (
    <div>
      <AppHeader title={course.data?.title ?? "Course"} showBack />
      <div className="space-y-4 px-4 py-4">
        {isLoading ? (
          <>
            <Skeleton className="h-24 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
          </>
        ) : isError || !course.data ? (
          <ErrorState onRetry={() => course.refetch()} />
        ) : (
          <>
            <div>
              <p className="text-sm text-muted-foreground">
                {school.data?.name ?? ""} {batch.data?.name ? `· ${batch.data.name}` : ""}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-foreground">{course.data.description}</p>
            </div>

            {summary ? (
              <div className="rounded-xl border border-border bg-card p-4">
                <ProgressIndicator percentage={summary.percentage} label="Course progress" />
                <p className="mt-2 text-sm text-muted-foreground">
                  {summary.completed} completed &middot; {summary.notStarted} pending
                </p>
              </div>
            ) : null}

            <section>
              <h2 className="mb-2 text-lg font-semibold text-foreground">Classes</h2>
              {!classes.data || classes.data.length === 0 ? (
                <EmptyState
                  icon={BookOpen}
                  title="No classes yet"
                  description="Classes for this course will appear here once published."
                />
              ) : (
                <div className="space-y-2">
                  {classes.data.map((cls) => (
                    <ClassCard key={cls.id} cls={cls} status={cls.progressStatus ?? "NOT_STARTED"} />
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
}
