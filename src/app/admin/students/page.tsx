"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Plus, Users, Search, KeyRound, TrendingUp, Shuffle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { StudentForm } from "@/components/admin/student-form";
import {
  useResetStudentPassword,
  useStudents,
  useUpdateStudentStatus,
  type StudentWithBatch,
} from "@/features/students/hooks";

function StatusToggle({ student }: { student: StudentWithBatch }) {
  const updateStatus = useUpdateStudentStatus(student.id);
  return (
    <div className="flex items-center gap-2">
      <Switch
        checked={student.status === "ACTIVE"}
        onCheckedChange={(checked) => {
          updateStatus.mutate(checked ? "ACTIVE" : "INACTIVE", {
            onSuccess: () => toast.success(`${student.fullName} ${checked ? "activated" : "deactivated"}.`),
            onError: () => toast.error("Could not update status."),
          });
        }}
        aria-label={`Toggle status for ${student.fullName}`}
      />
      <StatusBadge status={student.status} />
    </div>
  );
}

function ResetPasswordAction({ student }: { student: StudentWithBatch }) {
  const [open, setOpen] = useState(false);
  const resetPassword = useResetStudentPassword(student.id);
  return (
    <>
      <Button variant="ghost" size="icon-sm" aria-label={`Reset password for ${student.fullName}`} onClick={() => setOpen(true)}>
        <KeyRound className="h-4 w-4" />
      </Button>
      <ConfirmationDialog
        open={open}
        onOpenChange={setOpen}
        title="Reset password?"
        description={`This will reset ${student.fullName}'s password to the default prototype password.`}
        confirmLabel="Reset"
        loading={resetPassword.isPending}
        onConfirm={() =>
          resetPassword.mutate(undefined, {
            onSuccess: (data) => {
              toast.success(data.message);
              setOpen(false);
            },
            onError: () => toast.error("Could not reset password."),
          })
        }
      />
    </>
  );
}

export default function AdminStudentsPage() {
  const [search, setSearch] = useState("");
  const { data, isLoading, isError, refetch } = useStudents({ search: search || undefined });
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<StudentWithBatch | undefined>();

  function openCreate() {
    setEditingStudent(undefined);
    setSheetOpen(true);
  }
  function openEdit(student: StudentWithBatch) {
    setEditingStudent(student);
    setSheetOpen(true);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">Students</h2>
          <p className="text-sm text-muted-foreground">Manage student accounts and batch assignments.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" render={<Link href="/admin/students/mapping" />}>
            <Shuffle className="h-4 w-4" />
            Batch Mapping
          </Button>
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Add Student
          </Button>
        </div>
      </div>

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search students..." className="pl-8" aria-label="Search students" />
      </div>

      {isLoading ? (
        <Skeleton className="h-96 w-full rounded-xl" />
      ) : isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : !data || data.length === 0 ? (
        <EmptyState icon={Users} title="No students found" description="Add a student to get started." actionLabel="Add Student" onAction={openCreate} />
      ) : (
        <div className="rounded-xl border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>School / Batch</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((student) => (
                <TableRow key={student.id}>
                  <TableCell className="font-medium text-foreground">{student.fullName}</TableCell>
                  <TableCell>
                    {student.schoolName ?? "—"} / {student.batchName ?? "—"}
                  </TableCell>
                  <TableCell>{student.email}</TableCell>
                  <TableCell>
                    <StatusToggle student={student} />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon-sm" aria-label={`View progress for ${student.fullName}`} render={<Link href={`/admin/students/${student.id}`} />}>
                        <TrendingUp className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => openEdit(student)}>
                        Edit
                      </Button>
                      <ResetPasswordAction student={student} />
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
            <SheetTitle>{editingStudent ? "Edit Student" : "Add Student"}</SheetTitle>
          </SheetHeader>
          <StudentForm student={editingStudent} onDone={() => setSheetOpen(false)} />
        </SheetContent>
      </Sheet>
    </div>
  );
}
