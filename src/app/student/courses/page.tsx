"use client";

import { BookOpen } from "lucide-react";
import { AppHeader } from "@/components/shared/app-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { CourseCard } from "@/components/student/course-card";
import { useStudentDashboard } from "@/features/reports/dashboard-hooks";

export default function StudentCoursesPage() {
  const { data, isLoading, isError, refetch } = useStudentDashboard();

  return (
    <div>
      <AppHeader title="My Courses" />
      <div className="space-y-3 px-4 py-4">
        {isLoading ? (
          <>
            <Skeleton className="h-40 w-full rounded-xl" />
            <Skeleton className="h-40 w-full rounded-xl" />
            <Skeleton className="h-40 w-full rounded-xl" />
          </>
        ) : isError ? (
          <ErrorState onRetry={() => refetch()} />
        ) : !data || data.courseCards.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No courses assigned yet"
            description="Your Guru or Admin will assign courses to your batch. Please check back later."
          />
        ) : (
          data.courseCards.map((c) => (
            <CourseCard
              key={c.course.id}
              course={c.course}
              total={c.total}
              completed={c.completed}
              percentage={c.percentage}
              completionStatus={c.completionStatus}
            />
          ))
        )}
      </div>
    </div>
  );
}
