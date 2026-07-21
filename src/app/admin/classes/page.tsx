"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Plus, PlayCircle, Pencil, Trash2, ArrowUp, ArrowDown, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { YouTubePlayer } from "@/components/shared/youtube-player";
import { ComboSelect, ALL_VALUE } from "@/components/shared/combo-select";
import { ClassForm } from "@/components/admin/class-form";
import { useCourses } from "@/features/courses/hooks";
import { useBatches } from "@/features/batches/hooks";
import { useSchools } from "@/features/schools/hooks";
import {
  useClasses,
  useDeleteClass,
  useReorderClasses,
  useUpdateClassStatus,
} from "@/features/classes/hooks";
import { formatDate, formatDuration } from "@/lib/format";
import type { ClassWithProgress } from "@/features/classes/hooks";

function AdminClassesInner() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const schoolId = searchParams.get("schoolId") ?? ALL_VALUE;
  const batchId = searchParams.get("batchId") ?? ALL_VALUE;
  const courseIdParam = searchParams.get("courseId") ?? "";

  const schools = useSchools();
  const batches = useBatches({ schoolId: schoolId === ALL_VALUE ? undefined : schoolId });
  const courses = useCourses({
    schoolId: schoolId === ALL_VALUE ? undefined : schoolId,
    batchId: batchId === ALL_VALUE ? undefined : batchId,
  });
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<ClassWithProgress | undefined>();
  const [previewClass, setPreviewClass] = useState<ClassWithProgress | undefined>();
  const [deletingClass, setDeletingClass] = useState<ClassWithProgress | undefined>();

  const courseId = courseIdParam || courses.data?.[0]?.id || "";

  function setSchoolId(id: string) {
    const params = new URLSearchParams();
    if (id !== ALL_VALUE) params.set("schoolId", id);
    router.replace(`/admin/classes${params.toString() ? `?${params}` : ""}`);
  }

  function setBatchId(id: string) {
    const params = new URLSearchParams();
    if (schoolId !== ALL_VALUE) params.set("schoolId", schoolId);
    if (id !== ALL_VALUE) params.set("batchId", id);
    router.replace(`/admin/classes${params.toString() ? `?${params}` : ""}`);
  }

  function setCourseId(id: string) {
    const params = new URLSearchParams();
    if (schoolId !== ALL_VALUE) params.set("schoolId", schoolId);
    if (batchId !== ALL_VALUE) params.set("batchId", batchId);
    if (id) params.set("courseId", id);
    router.replace(`/admin/classes${params.toString() ? `?${params}` : ""}`);
  }

  const classes = useClasses(courseId || undefined);
  const reorderClasses = useReorderClasses();
  const deleteClass = useDeleteClass();

  const sorted = (classes.data ?? []).slice().sort((a, b) => a.displayOrder - b.displayOrder);

  function openCreate() {
    setEditingClass(undefined);
    setSheetOpen(true);
  }
  function openEdit(cls: ClassWithProgress) {
    setEditingClass(cls);
    setSheetOpen(true);
  }

  function move(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= sorted.length) return;
    const reordered = [...sorted];
    [reordered[index], reordered[targetIndex]] = [reordered[targetIndex], reordered[index]];
    reorderClasses.mutate(
      reordered.map((c) => c.id),
      { onError: () => toast.error("Could not reorder classes.") }
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">Classes</h2>
          <p className="text-sm text-muted-foreground">Manage classes within a course, in teaching order.</p>
        </div>
        <Button onClick={openCreate} disabled={!courseId}>
          <Plus className="h-4 w-4" />
          Add Class
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        <ComboSelect
          value={schoolId}
          onValueChange={setSchoolId}
          options={schools.data?.map((s) => ({ value: s.id, label: s.name })) ?? []}
          allLabel="All Schools"
          placeholder="All Schools"
        />
        <ComboSelect
          value={batchId}
          onValueChange={setBatchId}
          options={batches.data?.map((b) => ({ value: b.id, label: b.name })) ?? []}
          allLabel="All Batches"
          placeholder="All Batches"
        />
        <ComboSelect
          value={courseId}
          onValueChange={setCourseId}
          options={courses.data?.map((c) => ({ value: c.id, label: c.title })) ?? []}
          placeholder="Select a course"
          triggerClassName="w-72"
        />
      </div>

      {!courseId ? (
        <EmptyState icon={PlayCircle} title="Select a course" description="Choose a course above to manage its classes." />
      ) : classes.isLoading ? (
        <Skeleton className="h-96 w-full rounded-xl" />
      ) : classes.isError ? (
        <ErrorState onRetry={() => classes.refetch()} />
      ) : sorted.length === 0 ? (
        <EmptyState icon={PlayCircle} title="No classes yet" description="Add the first class for this course." actionLabel="Add Class" onAction={openCreate} />
      ) : (
        <div className="rounded-xl border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-20">Order</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sorted.map((cls, index) => (
                <TableRow key={cls.id}>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon-sm" aria-label="Move up" disabled={index === 0} onClick={() => move(index, -1)}>
                        <ArrowUp className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Move down"
                        disabled={index === sorted.length - 1}
                        onClick={() => move(index, 1)}
                      >
                        <ArrowDown className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell className="font-medium text-foreground">
                    {cls.classNumber}. {cls.title}
                  </TableCell>
                  <TableCell>{formatDate(cls.classDate)}</TableCell>
                  <TableCell>{formatDuration(cls.durationMinutes)}</TableCell>
                  <TableCell>
                    <StatusBadgeToggle cls={cls} />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon-sm" aria-label="Preview video" onClick={() => setPreviewClass(cls)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon-sm" aria-label="Edit class" onClick={() => openEdit(cls)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon-sm" aria-label="Delete class" onClick={() => setDeletingClass(cls)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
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
            <SheetTitle>{editingClass ? "Edit Class" : "Add Class"}</SheetTitle>
          </SheetHeader>
          <ClassForm cls={editingClass} defaultCourseId={courseId} onDone={() => setSheetOpen(false)} />
        </SheetContent>
      </Sheet>

      <Dialog open={!!previewClass} onOpenChange={(open) => !open && setPreviewClass(undefined)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{previewClass?.title}</DialogTitle>
          </DialogHeader>
          {previewClass ? <YouTubePlayer videoId={previewClass.youtubeVideoId} title={previewClass.title} /> : null}
        </DialogContent>
      </Dialog>

      <ConfirmationDialog
        open={!!deletingClass}
        onOpenChange={(open) => !open && setDeletingClass(undefined)}
        title="Delete this class?"
        description={`This will permanently remove "${deletingClass?.title}". This action cannot be undone.`}
        confirmLabel="Delete"
        destructive
        loading={deleteClass.isPending}
        onConfirm={() => {
          if (!deletingClass) return;
          deleteClass.mutate(deletingClass.id, {
            onSuccess: () => {
              toast.success("Class deleted.");
              setDeletingClass(undefined);
            },
            onError: () => toast.error("Could not delete class."),
          });
        }}
      />
    </div>
  );
}

function StatusBadgeToggle({ cls }: { cls: ClassWithProgress }) {
  const updateStatus = useUpdateClassStatus(cls.id);
  const nextStatus = cls.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
  return (
    <div className="flex items-center gap-2">
      <StatusBadge status={cls.status} />
      <Button
        variant="ghost"
        size="sm"
        disabled={updateStatus.isPending}
        onClick={() =>
          updateStatus.mutate(nextStatus, {
            onSuccess: () => toast.success(nextStatus === "PUBLISHED" ? "Class published." : "Class unpublished."),
            onError: () => toast.error("Could not update class status."),
          })
        }
      >
        {cls.status === "PUBLISHED" ? "Unpublish" : "Publish"}
      </Button>
    </div>
  );
}

export default function AdminClassesPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
      <AdminClassesInner />
    </Suspense>
  );
}
