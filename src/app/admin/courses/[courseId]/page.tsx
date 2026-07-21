"use client";

import { use } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowLeft, Archive, Plus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ErrorState } from "@/components/shared/error-state";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { useCourse, useUpdateCourseStatus } from "@/features/courses/hooks";
import { useClasses } from "@/features/classes/hooks";
import { useBatch } from "@/features/batches/hooks";
import { useSchool } from "@/features/schools/hooks";
import { formatDate, formatDuration } from "@/lib/format";

export default function AdminCourseDetailsPage({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = use(params);
  const course = useCourse(courseId);
  const classes = useClasses(courseId);
  const batch = useBatch(course.data?.batchId);
  const school = useSchool(course.data?.schoolId);
  const updateStatus = useUpdateCourseStatus(courseId);

  if (course.isLoading) return <Skeleton className="h-96 w-full rounded-xl" />;
  if (course.isError || !course.data) return <ErrorState onRetry={() => course.refetch()} />;

  const sortedClasses = (classes.data ?? []).slice().sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <div className="max-w-4xl space-y-6">
      <Link href="/admin/courses" className="inline-flex min-h-9 items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Courses
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">{course.data.title}</h2>
          <p className="text-sm text-muted-foreground">
            {school.data?.name} &middot; {batch.data?.name}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={course.data.status} />
          {course.data.status !== "ARCHIVED" ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                updateStatus.mutate("ARCHIVED", {
                  onSuccess: () => toast.success("Course archived."),
                  onError: () => toast.error("Could not archive course."),
                })
              }
            >
              <Archive className="h-4 w-4" />
              Archive
            </Button>
          ) : null}
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Course Description</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p className="text-foreground">{course.data.description || "No description provided."}</p>
          <p className="text-muted-foreground">
            Text/Book: {course.data.textOrBookName} &middot; Duration: {course.data.durationYears} year(s)
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Classes ({sortedClasses.length})</CardTitle>
          <Button size="sm" render={<Link href={`/admin/classes?courseId=${courseId}`} />}>
            <Plus className="h-4 w-4" />
            Manage Classes
          </Button>
        </CardHeader>
        <CardContent>
          {sortedClasses.length === 0 ? (
            <EmptyState title="No classes yet" description="Add classes to this course from the Classes page." />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>#</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedClasses.map((cls) => (
                  <TableRow key={cls.id}>
                    <TableCell>{cls.classNumber}</TableCell>
                    <TableCell>{cls.title}</TableCell>
                    <TableCell>{formatDate(cls.classDate)}</TableCell>
                    <TableCell>{formatDuration(cls.durationMinutes)}</TableCell>
                    <TableCell>
                      <StatusBadge status={cls.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
