"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Plus, School as SchoolIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { SchoolForm } from "@/components/admin/school-form";
import { useSchools, useUpdateSchoolStatus } from "@/features/schools/hooks";
import type { School } from "@/types";

function StatusToggle({ school }: { school: School }) {
  const updateStatus = useUpdateSchoolStatus(school.id);
  return (
    <div className="flex items-center gap-2">
      <Switch
        checked={school.status === "ACTIVE"}
        onCheckedChange={(checked) => {
          updateStatus.mutate(checked ? "ACTIVE" : "INACTIVE", {
            onSuccess: () => toast.success(`${school.name} ${checked ? "activated" : "deactivated"}.`),
            onError: () => toast.error("Could not update status."),
          });
        }}
        aria-label={`Toggle status for ${school.name}`}
      />
      <StatusBadge status={school.status} />
    </div>
  );
}

export default function AdminSchoolsPage() {
  const { data, isLoading, isError, refetch } = useSchools();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingSchool, setEditingSchool] = useState<School | undefined>();

  function openCreate() {
    setEditingSchool(undefined);
    setSheetOpen(true);
  }

  function openEdit(school: School) {
    setEditingSchool(school);
    setSheetOpen(true);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">Schools</h2>
          <p className="text-sm text-muted-foreground">Manage Vedanta schools across the organization.</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add School
        </Button>
      </div>

      {isLoading ? (
        <Skeleton className="h-96 w-full rounded-xl" />
      ) : isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : !data || data.length === 0 ? (
        <EmptyState icon={SchoolIcon} title="No schools yet" description="Add your first school to get started." actionLabel="Add School" onAction={openCreate} />
      ) : (
        <div className="rounded-xl border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((school) => (
                <TableRow key={school.id} className="cursor-pointer" onClick={() => openEdit(school)}>
                  <TableCell>
                    <p className="font-medium text-foreground">{school.name}</p>
                    <p className="text-sm text-muted-foreground">{school.shortName}</p>
                  </TableCell>
                  <TableCell>{school.location}</TableCell>
                  <TableCell>{school.contactEmail}</TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <StatusToggle school={school} />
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
            <SheetTitle>{editingSchool ? "Edit School" : "Add School"}</SheetTitle>
          </SheetHeader>
          <SchoolForm school={editingSchool} onDone={() => setSheetOpen(false)} />
        </SheetContent>
      </Sheet>
    </div>
  );
}
