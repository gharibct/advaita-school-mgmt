import { z } from "zod";

export const courseSchema = z.object({
  title: z.string().trim().min(2, "Course title is required."),
  textOrBookName: z.string().trim().min(2, "Text or book name is required."),
  batchId: z.string().min(1, "Please select a batch."),
  description: z.string().trim().max(1000, "Description must be under 1000 characters."),
  durationYears: z
    .number({ error: "Duration is required." })
    .min(1, "Duration must be at least 1 year.")
    .max(4, "Duration must be at most 4 years."),
});
export type CourseFormValues = z.infer<typeof courseSchema>;

export const videoSelectionSchema = z.object({
  videoId: z.string().min(1),
  title: z.string().trim().min(2, "Class title is required."),
  sequence: z.number().min(1),
});

export const courseFromVideosSchema = z.object({
  title: z.string().trim().min(2, "Course title is required."),
  textOrBookName: z.string().trim().min(2, "Text or book name is required."),
  batchId: z.string().min(1, "Please select a batch."),
  description: z.string().trim().max(1000),
  durationYears: z
    .number({ error: "Duration is required." })
    .min(1, "Duration must be at least 1 year.")
    .max(4, "Duration must be at most 4 years."),
  selections: z.array(videoSelectionSchema).min(1, "Select at least one video."),
});
export type CourseFromVideosFormValues = z.infer<typeof courseFromVideosSchema>;
