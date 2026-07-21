"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
import { courseSchema, type CourseFormValues } from "@/schemas/course";
import { useCreateCourse, useUpdateCourse } from "@/features/courses/hooks";
import { useBatches } from "@/features/batches/hooks";
import { useSchools } from "@/features/schools/hooks";
import type { Course } from "@/types";

interface CourseFormProps {
  course?: Course;
  onDone: () => void;
}

export function CourseForm({ course, onDone }: CourseFormProps) {
  const schools = useSchools();
  const batches = useBatches();
  const createCourse = useCreateCourse();
  const updateCourse = useUpdateCourse(course?.id ?? "");
  const isEdit = !!course;

  const form = useForm<CourseFormValues>({
    resolver: zodResolver(courseSchema),
    defaultValues: {
      title: course?.title ?? "",
      textOrBookName: course?.textOrBookName ?? "",
      batchId: course?.batchId ?? "",
      description: course?.description ?? "",
      durationYears: course?.durationYears ?? 1,
    },
  });

  useEffect(() => {
    form.reset({
      title: course?.title ?? "",
      textOrBookName: course?.textOrBookName ?? "",
      batchId: course?.batchId ?? "",
      description: course?.description ?? "",
      durationYears: course?.durationYears ?? 1,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [course?.id]);

  function onSubmit(values: CourseFormValues) {
    const mutation = isEdit ? updateCourse : createCourse;
    mutation.mutate(values, {
      onSuccess: () => {
        toast.success(isEdit ? "Course updated." : "Course created.");
        onDone();
      },
      onError: (err) => toast.error(err instanceof Error ? err.message : "Could not save course."),
    });
  }

  const isPending = createCourse.isPending || updateCourse.isPending;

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
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Course Title</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="e.g. Bhagavad Gita" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="textOrBookName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Text or Book Name</FormLabel>
                <FormControl>
                  <Input {...field} />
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
          <FormField
            control={form.control}
            name="durationYears"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Duration (years)</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min={1}
                    max={4}
                    value={field.value}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Description</FormLabel>
                <FormControl>
                  <Textarea {...field} rows={3} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <SheetFooter>
          <Button type="submit" disabled={isPending}>
            {isPending ? "Saving..." : isEdit ? "Save Changes" : "Create Course"}
          </Button>
          <Button type="button" variant="outline" onClick={onDone}>
            Cancel
          </Button>
        </SheetFooter>
      </form>
    </Form>
  );
}
