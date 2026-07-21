"use client";

import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm } from "react-hook-form";
import { toast } from "sonner";
import { ArrowLeft, ArrowUp, ArrowDown, X } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { courseFromVideosSchema, type CourseFromVideosFormValues } from "@/schemas/course";
import { useBatches } from "@/features/batches/hooks";
import { useVideos } from "@/features/videos/hooks";
import { useCreateCourseFromVideos } from "@/features/courses/hooks";
import { formatDuration } from "@/lib/format";

export default function CreateCourseFromVideosPage() {
  const router = useRouter();
  const batches = useBatches();
  const videos = useVideos({ status: "ACTIVE" });
  const createFromVideos = useCreateCourseFromVideos();

  const form = useForm<CourseFromVideosFormValues>({
    resolver: zodResolver(courseFromVideosSchema),
    defaultValues: {
      title: "",
      textOrBookName: "",
      batchId: "",
      description: "",
      durationYears: 1,
      selections: [],
    },
  });

  const { fields, append, remove, move } = useFieldArray({ control: form.control, name: "selections" });
  const selectedVideoIds = new Set(fields.map((f) => f.videoId));

  function toggleVideo(videoId: string, title: string, checked: boolean) {
    if (checked) {
      append({ videoId, title, sequence: fields.length + 1 });
    } else {
      const index = fields.findIndex((f) => f.videoId === videoId);
      if (index !== -1) remove(index);
    }
  }

  function onSubmit(values: CourseFromVideosFormValues) {
    const selections = values.selections.map((s, i) => ({ ...s, sequence: i + 1 }));
    createFromVideos.mutate(
      { ...values, selections },
      {
        onSuccess: ({ course }) => {
          toast.success(`Course "${course.title}" created with ${selections.length} classes.`);
          router.replace(`/admin/courses/${course.id}`);
        },
        onError: (err) => toast.error(err instanceof Error ? err.message : "Could not create course."),
      }
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <Link href="/admin/courses" className="inline-flex min-h-9 items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Courses
      </Link>

      <div>
        <h2 className="text-2xl font-semibold text-foreground">Create Course from Existing Videos</h2>
        <p className="text-sm text-muted-foreground">
          Reuse videos from the library to quickly assemble a new course without re-uploading content.
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" noValidate>
          <Card>
            <CardHeader>
              <CardTitle>Course Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Course Title</FormLabel>
                    <FormControl>
                      <Input {...field} />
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
                          <SelectValue placeholder="Select a batch" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {batches.data?.map((b) => (
                          <SelectItem key={b.id} value={b.id}>
                            {b.name}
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
                      <Input type="number" min={1} max={4} value={field.value} onChange={(e) => field.onChange(Number(e.target.value))} />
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
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Select Videos from Library</CardTitle>
            </CardHeader>
            <CardContent>
              {videos.isLoading ? (
                <Skeleton className="h-40 w-full rounded-xl" />
              ) : !videos.data || videos.data.length === 0 ? (
                <EmptyState title="No videos in library" description="Add videos to the Video Library first." />
              ) : (
                <div className="max-h-80 space-y-1 overflow-y-auto rounded-lg border border-border p-2">
                  {videos.data.map((video) => (
                    <label
                      key={video.id}
                      className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-2 hover:bg-muted"
                    >
                      <Checkbox
                        checked={selectedVideoIds.has(video.id)}
                        onCheckedChange={(checked) => toggleVideo(video.id, video.title, checked === true)}
                      />
                      <span className="min-w-0 flex-1 truncate text-sm text-foreground">{video.title}</span>
                      <span className="shrink-0 text-sm text-muted-foreground">{formatDuration(video.durationMinutes)}</span>
                    </label>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Selected Videos ({fields.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {fields.length === 0 ? (
                <p className="text-sm text-muted-foreground">Select videos above to add them as classes, in order.</p>
              ) : (
                <div className="space-y-2">
                  {fields.map((field, index) => (
                    <div key={field.id} className="flex items-center gap-2 rounded-lg border border-border p-2">
                      <span className="w-6 shrink-0 text-center text-sm text-muted-foreground">{index + 1}</span>
                      <FormField
                        control={form.control}
                        name={`selections.${index}.title`}
                        render={({ field: titleField }) => (
                          <Input {...titleField} className="flex-1" aria-label={`Class title for video ${index + 1}`} />
                        )}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Move up"
                        disabled={index === 0}
                        onClick={() => move(index, index - 1)}
                      >
                        <ArrowUp className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Move down"
                        disabled={index === fields.length - 1}
                        onClick={() => move(index, index + 1)}
                      >
                        <ArrowDown className="h-4 w-4" />
                      </Button>
                      <Button type="button" variant="ghost" size="icon-sm" aria-label="Remove" onClick={() => remove(index)}>
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
              {form.formState.errors.selections ? (
                <p className="mt-2 text-sm font-medium text-destructive">{form.formState.errors.selections.message}</p>
              ) : null}
            </CardContent>
          </Card>

          <Button type="submit" size="lg" disabled={createFromVideos.isPending}>
            {createFromVideos.isPending ? "Creating Course..." : "Create Course"}
          </Button>
        </form>
      </Form>
    </div>
  );
}
