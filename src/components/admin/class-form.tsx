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
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { SheetFooter } from "@/components/ui/sheet";
import { classSchema, type ClassFormValues } from "@/schemas/class";
import { useCreateClass, useUpdateClass } from "@/features/classes/hooks";
import { useCourses } from "@/features/courses/hooks";
import type { Class } from "@/types";

interface ClassFormProps {
  cls?: Class;
  defaultCourseId?: string;
  onDone: () => void;
}

export function ClassForm({ cls, defaultCourseId, onDone }: ClassFormProps) {
  const courses = useCourses();
  const createClass = useCreateClass();
  const updateClass = useUpdateClass(cls?.id ?? "");
  const isEdit = !!cls;

  const form = useForm<ClassFormValues>({
    resolver: zodResolver(classSchema),
    defaultValues: {
      title: cls?.title ?? "",
      courseId: cls?.courseId ?? defaultCourseId ?? "",
      classDate: cls?.classDate ?? "",
      description: cls?.description ?? "",
      youtubeVideoId: cls?.youtubeVideoId ?? "",
      durationMinutes: cls?.durationMinutes ?? 45,
    },
  });

  useEffect(() => {
    form.reset({
      title: cls?.title ?? "",
      courseId: cls?.courseId ?? defaultCourseId ?? "",
      classDate: cls?.classDate ?? "",
      description: cls?.description ?? "",
      youtubeVideoId: cls?.youtubeVideoId ?? "",
      durationMinutes: cls?.durationMinutes ?? 45,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cls?.id]);

  function onSubmit(values: ClassFormValues) {
    const mutation = isEdit ? updateClass : createClass;
    mutation.mutate(values, {
      onSuccess: () => {
        toast.success(isEdit ? "Class updated." : "Class created.");
        onDone();
      },
      onError: (err) => toast.error(err instanceof Error ? err.message : "Could not save class."),
    });
  }

  const isPending = createClass.isPending || updateClass.isPending;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-1 flex-col" noValidate>
        <div className="flex-1 space-y-4 overflow-y-auto px-4">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Class Title</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="courseId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Course</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select a course" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {courses.data?.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="grid grid-cols-2 gap-3">
            <FormField
              control={form.control}
              name="classDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Class Date</FormLabel>
                  <FormControl>
                    <Input {...field} type="date" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="durationMinutes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Duration (minutes)</FormLabel>
                  <FormControl>
                    <Input type="number" min={5} max={240} value={field.value} onChange={(e) => field.onChange(Number(e.target.value))} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <FormField
            control={form.control}
            name="youtubeVideoId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>YouTube Video ID</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="e.g. dQw4w9WgXcQ" />
                </FormControl>
                <FormDescription>Store only the video ID, not the full URL.</FormDescription>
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
            {isPending ? "Saving..." : isEdit ? "Save Changes" : "Create Class"}
          </Button>
          <Button type="button" variant="outline" onClick={onDone}>
            Cancel
          </Button>
        </SheetFooter>
      </form>
    </Form>
  );
}
