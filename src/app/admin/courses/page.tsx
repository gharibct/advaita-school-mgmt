"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Plus, BookOpen, ArrowUp, ArrowDown, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { CourseForm } from "@/components/admin/course-form";
import { useCourses, useReorderCourses, useUpdateCourseStatus } from "@/features/courses/hooks";
import { useBatches } from "@/features/batches/hooks";
import type { Course } from "@/types";

const ALL = "ALL";

export default function AdminCoursesPage() {
  const [batchId, setBatchId] = useState<string>(ALL);
  const batches = useBatches();
  const { data, isLoading, isError, refetch } = useCourses({ batchId: batchId === ALL ? undefined : batchId });
  const reorderCourses = useReorderCourses();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | undefined>();

  const sorted = (data ?? []).slice().sort((a, b) => a.displayOrder - b.displayOrder);

  function openCreate() {
    setEditingCourse(undefined);
    setSheetOpen(true);
  }
  function openEdit(course: Course) {
    setEditingCourse(course);
    setSheetOpen(true);
  }

  function move(index: number, direction: -1 | 1) {
    if (batchId === ALL) return;
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= sorted.length) return;
    const reordered = [...sorted];
    [reordered[index], reordered[targetIndex]] = [reordered[targetIndex], reordered[index]];
    reorderCourses.mutate(
      reordered.map((c) => c.id),
      { onError: () => toast.error("Could not reorder courses.") }
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">Courses</h2>
          <p className="text-sm text-muted-foreground">Manage Vedanta texts and books taught within each batch.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" render={<Link href="/admin/courses/from-videos" />}>
            <Video className="h-4 w-4" />
            Create from Videos
          </Button>
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Add Course
          </Button>
        </div>
      </div>

      <Select value={batchId} onValueChange={(v) => setBatchId(v ?? ALL)}>
        <SelectTrigger className="w-64">
          <SelectValue placeholder="All Batches" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>All Batches</SelectItem>
          {batches.data?.map((b) => (
            <SelectItem key={b.id} value={b.id}>
              {b.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {isLoading ? (
        <Skeleton className="h-96 w-full rounded-xl" />
      ) : isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : sorted.length === 0 ? (
        <EmptyState icon={BookOpen} title="No courses yet" description="Add a course to a batch to get started." actionLabel="Add Course" onAction={openCreate} />
      ) : (
        <div className="rounded-xl border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                {batchId !== ALL ? <TableHead className="w-20">Order</TableHead> : null}
                <TableHead>Title</TableHead>
                <TableHead>Text / Book</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sorted.map((course, index) => (
                <TableRow key={course.id}>
                  {batchId !== ALL ? (
                    <TableCell>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Move ${course.title} up`}
                          disabled={index === 0}
                          onClick={() => move(index, -1)}
                        >
                          <ArrowUp className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Move ${course.title} down`}
                          disabled={index === sorted.length - 1}
                          onClick={() => move(index, 1)}
                        >
                          <ArrowDown className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  ) : null}
                  <TableCell>
                    <Link href={`/admin/courses/${course.id}`} className="font-medium text-primary hover:underline">
                      {course.title}
                    </Link>
                  </TableCell>
                  <TableCell>{course.textOrBookName}</TableCell>
                  <TableCell>{course.durationYears} yr</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={course.status} />
                      <Button variant="ghost" size="sm" onClick={() => openEdit(course)}>
                        Edit
                      </Button>
                      <PublishToggle course={course} />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent className="flex w-full flex-col sm:max-w-md">
          <SheetHeader>
            <SheetTitle>{editingCourse ? "Edit Course" : "Add Course"}</SheetTitle>
          </SheetHeader>
          <CourseForm course={editingCourse} onDone={() => setSheetOpen(false)} />
        </SheetContent>
      </Sheet>
    </div>
  );
}

function PublishToggle({ course }: { course: Course }) {
  const updateStatus = useUpdateCourseStatus(course.id);
  const nextStatus = course.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
  return (
    <Button
      variant="ghost"
      size="sm"
      disabled={updateStatus.isPending}
      onClick={() =>
        updateStatus.mutate(nextStatus, {
          onSuccess: () => toast.success(nextStatus === "PUBLISHED" ? "Course published." : "Course unpublished."),
          onError: () => toast.error("Could not update course status."),
        })
      }
    >
      {course.status === "PUBLISHED" ? "Unpublish" : "Publish"}
    </Button>
  );
}
