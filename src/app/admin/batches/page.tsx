"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Plus, CalendarRange } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { ComboSelect, ALL_VALUE } from "@/components/shared/combo-select";
import { BatchForm } from "@/components/admin/batch-form";
import { useBatches, useUpdateBatchStatus } from "@/features/batches/hooks";
import { useSchools } from "@/features/schools/hooks";
import { formatDate } from "@/lib/format";
import type { Batch } from "@/types";

function StatusToggle({ batch }: { batch: Batch }) {
  const updateStatus = useUpdateBatchStatus(batch.id);
  return (
    <div className="flex items-center gap-2">
      <Switch
        checked={batch.status === "ACTIVE"}
        onCheckedChange={(checked) => {
          updateStatus.mutate(checked ? "ACTIVE" : "INACTIVE", {
            onSuccess: () => toast.success(`${batch.name} ${checked ? "activated" : "deactivated"}.`),
            onError: () => toast.error("Could not update status."),
          });
        }}
        aria-label={`Toggle status for ${batch.name}`}
      />
      <StatusBadge status={batch.status} />
    </div>
  );
}

function AdminBatchesInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const schoolId = searchParams.get("schoolId") ?? ALL_VALUE;

  const { data, isLoading, isError, refetch } = useBatches({
    schoolId: schoolId === ALL_VALUE ? undefined : schoolId,
  });
  const schools = useSchools();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingBatch, setEditingBatch] = useState<Batch | undefined>();

  function setSchoolId(id: string) {
    const params = new URLSearchParams();
    if (id !== ALL_VALUE) params.set("schoolId", id);
    router.replace(`/admin/batches${params.toString() ? `?${params}` : ""}`);
  }

  function openCreate() {
    setEditingBatch(undefined);
    setSheetOpen(true);
  }

  function openEdit(batch: Batch) {
    setEditingBatch(batch);
    setSheetOpen(true);
  }

  function schoolName(id: string) {
    return schools.data?.find((s) => s.id === id)?.name ?? id;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">Batches</h2>
          <p className="text-sm text-muted-foreground">Manage student batches across all schools.</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add Batch
        </Button>
      </div>

      <ComboSelect
        value={schoolId}
        onValueChange={setSchoolId}
        options={schools.data?.map((s) => ({ value: s.id, label: s.name })) ?? []}
        allLabel="All Schools"
        placeholder="All Schools"
      />

      {isLoading ? (
        <Skeleton className="h-96 w-full rounded-xl" />
      ) : isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : !data || data.length === 0 ? (
        <EmptyState icon={CalendarRange} title="No batches yet" description="Add a batch to a school to get started." actionLabel="Add Batch" onAction={openCreate} />
      ) : (
        <div className="rounded-xl border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>School</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((batch) => (
                <TableRow key={batch.id} className="cursor-pointer" onClick={() => openEdit(batch)}>
                  <TableCell className="font-medium text-foreground">{batch.name}</TableCell>
                  <TableCell>{schoolName(batch.schoolId)}</TableCell>
                  <TableCell>
                    {formatDate(batch.startDate)} · {batch.durationYears} yr
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <StatusToggle batch={batch} />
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
            <SheetTitle>{editingBatch ? "Edit Batch" : "Add Batch"}</SheetTitle>
          </SheetHeader>
          <BatchForm batch={editingBatch} onDone={() => setSheetOpen(false)} />
        </SheetContent>
      </Sheet>
    </div>
  );
}

export default function AdminBatchesPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
      <AdminBatchesInner />
    </Suspense>
  );
}
