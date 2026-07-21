"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Plus, PlayCircle, Pencil, Trash2, ArrowUp, ArrowDown, Eye } from "lucide-react";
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
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { YouTubePlayer } from "@/components/shared/youtube-player";
import { ClassForm } from "@/components/admin/class-form";
import { useCourses } from "@/features/courses/hooks";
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
  const courses = useCourses();
  const [manualCourseId, setManualCourseId] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<ClassWithProgress | undefined>();
  const [previewClass, setPreviewClass] = useState<ClassWithProgress | undefined>();
  const [deletingClass, setDeletingClass] = useState<ClassWithProgress | undefined>();

  const courseId = manualCourseId ?? searchParams.get("courseId") ?? courses.data?.[0]?.id ?? "";
  function setCourseId(id: string) {
    setManualCourseId(id);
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

      <Select value={courseId} onValueChange={(v) => setCourseId(v ?? "")}>
        <SelectTrigger className="w-72">
          <SelectValue placeholder="Select a course" />
        </SelectTrigger>
        <SelectContent>
          {courses.data?.map((c) => (
            <SelectItem key={c.id} value={c.id}>
              {c.title}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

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
