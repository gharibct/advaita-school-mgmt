"use client";

import Link from "next/link";
import { toast } from "sonner";
import { ArrowLeft, Shuffle } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { useGurus, useUpdateGuruSchool } from "@/features/gurus/hooks";
import { useSchools } from "@/features/schools/hooks";

function MappingRow({ guruId, schoolId }: { guruId: string; schoolId: string | null }) {
  const schools = useSchools();
  const updateSchool = useUpdateGuruSchool(guruId);
  return (
    <Select
      value={schoolId ?? ""}
      onValueChange={(value) => {
        if (!value || value === schoolId) return;
        updateSchool.mutate(value, {
          onSuccess: () => toast.success("Guru reassigned to new school."),
          onError: (err) => toast.error(err instanceof Error ? err.message : "Could not update school mapping."),
        });
      }}
    >
      <SelectTrigger className="w-64">
        <SelectValue placeholder="Select school" />
      </SelectTrigger>
      <SelectContent>
        {schools.data?.map((s) => (
          <SelectItem key={s.id} value={s.id}>
            {s.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export default function GuruSchoolMappingPage() {
  const gurus = useGurus();

  return (
    <div className="space-y-4">
      <Link href="/admin/gurus" className="inline-flex min-h-9 items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Gurus
      </Link>

      <div>
        <h2 className="text-2xl font-semibold text-foreground">Guru School Mapping</h2>
        <p className="text-sm text-muted-foreground">
          Only one active Guru is allowed per school for this MVP. Reassigning will be blocked if the target school
          already has an active Guru.
        </p>
      </div>

      {gurus.isLoading ? (
        <Skeleton className="h-96 w-full rounded-xl" />
      ) : gurus.isError ? (
        <ErrorState onRetry={() => gurus.refetch()} />
      ) : !gurus.data || gurus.data.length === 0 ? (
        <EmptyState icon={Shuffle} title="No Gurus found" description="Add a Guru first." />
      ) : (
        <div className="rounded-xl border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Guru</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Current School</TableHead>
                <TableHead>Reassign</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {gurus.data.map((guru) => (
                <TableRow key={guru.id}>
                  <TableCell className="font-medium text-foreground">{guru.fullName}</TableCell>
                  <TableCell>
                    <StatusBadge status={guru.status} />
                  </TableCell>
                  <TableCell>{guru.schoolName ?? "Unassigned"}</TableCell>
                  <TableCell>
                    <MappingRow guruId={guru.id} schoolId={guru.schoolId} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
