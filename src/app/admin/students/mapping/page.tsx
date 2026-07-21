"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowLeft, Shuffle } from "lucide-react";
import { Input } from "@/components/ui/input";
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
import { useStudents, useUpdateStudentBatch } from "@/features/students/hooks";
import { useBatches } from "@/features/batches/hooks";
import { useSchools } from "@/features/schools/hooks";

function MappingRow({ studentId, batchId, batches }: { studentId: string; batchId: string | null; batches: { id: string; label: string }[] }) {
  const updateBatch = useUpdateStudentBatch(studentId);
  return (
    <Select
      value={batchId ?? ""}
      onValueChange={(value) => {
        if (!value || value === batchId) return;
        updateBatch.mutate(value, {
          onSuccess: () => toast.success("Student remapped to new batch."),
          onError: () => toast.error("Could not update batch mapping."),
        });
      }}
    >
      <SelectTrigger className="w-64">
        <SelectValue placeholder="Select batch" />
      </SelectTrigger>
      <SelectContent>
        {batches.map((b) => (
          <SelectItem key={b.id} value={b.id}>
            {b.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export default function StudentBatchMappingPage() {
  const [search, setSearch] = useState("");
  const students = useStudents({ search: search || undefined });
  const batchesQuery = useBatches();
  const schoolsQuery = useSchools();

  const batchOptions =
    batchesQuery.data?.map((b) => {
      const school = schoolsQuery.data?.find((s) => s.id === b.schoolId);
      return { id: b.id, label: `${b.name}${school ? ` (${school.shortName})` : ""}` };
    }) ?? [];

  return (
    <div className="space-y-4">
      <Link href="/admin/students" className="inline-flex min-h-9 items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Students
      </Link>

      <div>
        <h2 className="text-2xl font-semibold text-foreground">Student Batch Mapping</h2>
        <p className="text-sm text-muted-foreground">
          Every student belongs to exactly one active batch. Change the batch below to remap a student.
        </p>
      </div>

      <Input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search students..."
        aria-label="Search students"
        className="max-w-sm"
      />

      {students.isLoading ? (
        <Skeleton className="h-96 w-full rounded-xl" />
      ) : students.isError ? (
        <ErrorState onRetry={() => students.refetch()} />
      ) : !students.data || students.data.length === 0 ? (
        <EmptyState icon={Shuffle} title="No students found" description="Try a different search." />
      ) : (
        <div className="rounded-xl border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Current Batch</TableHead>
                <TableHead>Reassign</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {students.data.map((student) => (
                <TableRow key={student.id}>
                  <TableCell className="font-medium text-foreground">{student.fullName}</TableCell>
                  <TableCell>{student.batchName ?? "Unassigned"}</TableCell>
                  <TableCell>
                    <MappingRow studentId={student.id} batchId={student.batchId} batches={batchOptions} />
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
