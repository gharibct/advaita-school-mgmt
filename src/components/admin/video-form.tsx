"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
import { videoSchema, type VideoFormValues } from "@/schemas/video";
import { useCreateVideo, useUpdateVideo } from "@/features/videos/hooks";
import type { Video } from "@/types";

interface VideoFormProps {
  video?: Video;
  onDone: () => void;
}

export function VideoForm({ video, onDone }: VideoFormProps) {
  const createVideo = useCreateVideo();
  const updateVideo = useUpdateVideo(video?.id ?? "");
  const isEdit = !!video;

  const form = useForm<VideoFormValues>({
    resolver: zodResolver(videoSchema),
    defaultValues: {
      title: video?.title ?? "",
      youtubeVideoId: video?.youtubeVideoId ?? "",
      durationMinutes: video?.durationMinutes ?? 45,
      originalClassDate: video?.originalClassDate ?? "",
      description: video?.description ?? "",
    },
  });

  useEffect(() => {
    form.reset({
      title: video?.title ?? "",
      youtubeVideoId: video?.youtubeVideoId ?? "",
      durationMinutes: video?.durationMinutes ?? 45,
      originalClassDate: video?.originalClassDate ?? "",
      description: video?.description ?? "",
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [video?.id]);

  function onSubmit(values: VideoFormValues) {
    const mutation = isEdit ? updateVideo : createVideo;
    mutation.mutate(values, {
      onSuccess: () => {
        toast.success(isEdit ? "Video updated." : "Video added.");
        onDone();
      },
      onError: (err) => toast.error(err instanceof Error ? err.message : "Could not save video."),
    });
  }

  const isPending = createVideo.isPending || updateVideo.isPending;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-1 flex-col" noValidate>
        <div className="flex-1 space-y-4 overflow-y-auto px-4">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Video Title</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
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
          <div className="grid grid-cols-2 gap-3">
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
            <FormField
              control={form.control}
              name="originalClassDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Original Class Date</FormLabel>
                  <FormControl>
                    <Input {...field} type="date" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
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
            {isPending ? "Saving..." : isEdit ? "Save Changes" : "Add Video"}
          </Button>
          <Button type="button" variant="outline" onClick={onDone}>
            Cancel
          </Button>
        </SheetFooter>
      </form>
    </Form>
  );
}
