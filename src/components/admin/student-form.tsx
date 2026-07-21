"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { SheetFooter } from "@/components/ui/sheet";
import { studentSchema, type StudentFormValues } from "@/schemas/student";
import { useCreateStudent, useUpdateStudent, useUpdateStudentBatch } from "@/features/students/hooks";
import { useBatches } from "@/features/batches/hooks";
import { useSchools } from "@/features/schools/hooks";
import type { StudentWithBatch } from "@/features/students/hooks";

interface StudentFormProps {
  student?: StudentWithBatch;
  onDone: () => void;
}

export function StudentForm({ student, onDone }: StudentFormProps) {
  const schools = useSchools();
  const batches = useBatches();
  const createStudent = useCreateStudent();
  const updateStudent = useUpdateStudent(student?.id ?? "");
  const updateBatch = useUpdateStudentBatch(student?.id ?? "");
  const isEdit = !!student;

  const form = useForm<StudentFormValues>({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      fullName: student?.fullName ?? "",
      email: student?.email ?? "",
      mobileNumber: student?.mobileNumber ?? "",
      dateOfBirth: student?.dateOfBirth ?? "",
      batchId: student?.batchId ?? "",
    },
  });

  useEffect(() => {
    form.reset({
      fullName: student?.fullName ?? "",
      email: student?.email ?? "",
      mobileNumber: student?.mobileNumber ?? "",
      dateOfBirth: student?.dateOfBirth ?? "",
      batchId: student?.batchId ?? "",
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [student?.id]);

  function onSubmit(values: StudentFormValues) {
    if (isEdit) {
      updateStudent.mutate(
        { fullName: values.fullName, email: values.email, mobileNumber: values.mobileNumber, dateOfBirth: values.dateOfBirth },
        {
          onSuccess: () => {
            if (values.batchId !== student?.batchId) {
              updateBatch.mutate(values.batchId, {
                onSuccess: () => {
                  toast.success("Student updated.");
                  onDone();
                },
                onError: () => toast.error("Student saved, but batch update failed."),
              });
            } else {
              toast.success("Student updated.");
              onDone();
            }
          },
          onError: (err) => toast.error(err instanceof Error ? err.message : "Could not save student."),
        }
      );
    } else {
      createStudent.mutate(values, {
        onSuccess: () => {
          toast.success("Student created.");
          onDone();
        },
        onError: (err) => toast.error(err instanceof Error ? err.message : "Could not save student."),
      });
    }
  }

  const isPending = createStudent.isPending || updateStudent.isPending || updateBatch.isPending;

  function batchLabel(batchId: string) {
    const batch = batches.data?.find((b) => b.id === batchId);
    if (!batch) return batchId;
    const school = schools.data?.find((s) => s.id === batch.schoolId);
    return `${batch.name}${school ? ` (${school.shortName})` : ""}`;
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-1 flex-col" noValidate>
        <div className="flex-1 space-y-4 overflow-y-auto px-4">
          <FormField
            control={form.control}
            name="fullName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Full Name</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input {...field} type="email" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="mobileNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Mobile Number</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="dateOfBirth"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Date of Birth (optional)</FormLabel>
                <FormControl>
                  <Input {...field} type="date" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="batchId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Batch</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select a batch">
                        {field.value ? batchLabel(field.value) : undefined}
                      </SelectValue>
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {batches.data?.map((b) => (
                      <SelectItem key={b.id} value={b.id}>
                        {batchLabel(b.id)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <SheetFooter>
          <Button type="submit" disabled={isPending}>
            {isPending ? "Saving..." : isEdit ? "Save Changes" : "Create Student"}
          </Button>
          <Button type="button" variant="outline" onClick={onDone}>
            Cancel
          </Button>
        </SheetFooter>
      </form>
    </Form>
  );
}
