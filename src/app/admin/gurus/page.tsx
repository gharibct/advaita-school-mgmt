"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Plus, GraduationCap, Shuffle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { GuruForm } from "@/components/admin/guru-form";
import { useGurus, useUpdateGuruStatus, type GuruWithSchool } from "@/features/gurus/hooks";

function StatusToggle({ guru }: { guru: GuruWithSchool }) {
  const updateStatus = useUpdateGuruStatus(guru.id);
  return (
    <div className="flex items-center gap-2">
      <Switch
        checked={guru.status === "ACTIVE"}
        onCheckedChange={(checked) => {
          updateStatus.mutate(checked ? "ACTIVE" : "INACTIVE", {
            onSuccess: () => toast.success(`${guru.fullName} ${checked ? "activated" : "deactivated"}.`),
            onError: () => toast.error("Could not update status."),
          });
        }}
        aria-label={`Toggle status for ${guru.fullName}`}
      />
      <StatusBadge status={guru.status} />
    </div>
  );
}

export default function AdminGurusPage() {
  const { data, isLoading, isError, refetch } = useGurus();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingGuru, setEditingGuru] = useState<GuruWithSchool | undefined>();

  function openCreate() {
    setEditingGuru(undefined);
    setSheetOpen(true);
  }
  function openEdit(guru: GuruWithSchool) {
    setEditingGuru(guru);
    setSheetOpen(true);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">Gurus</h2>
          <p className="text-sm text-muted-foreground">Manage Gurus and their school assignments.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" render={<Link href="/admin/gurus/mapping" />}>
            <Shuffle className="h-4 w-4" />
            School Mapping
          </Button>
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Add Guru
          </Button>
        </div>
      </div>

      {isLoading ? (
        <Skeleton className="h-96 w-full rounded-xl" />
      ) : isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : !data || data.length === 0 ? (
        <EmptyState icon={GraduationCap} title="No Gurus yet" description="Add a Guru and assign them to a school." actionLabel="Add Guru" onAction={openCreate} />
      ) : (
        <div className="rounded-xl border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>School</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((guru) => (
                <TableRow key={guru.id}>
                  <TableCell className="font-medium text-foreground">{guru.fullName}</TableCell>
                  <TableCell>{guru.schoolName ?? "Unassigned"}</TableCell>
                  <TableCell>{guru.email}</TableCell>
                  <TableCell>
                    <StatusToggle guru={guru} />
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" onClick={() => openEdit(guru)}>
                      Edit
                    </Button>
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
            <SheetTitle>{editingGuru ? "Edit Guru" : "Add Guru"}</SheetTitle>
          </SheetHeader>
          <GuruForm guru={editingGuru} onDone={() => setSheetOpen(false)} />
        </SheetContent>
      </Sheet>
    </div>
  );
}
