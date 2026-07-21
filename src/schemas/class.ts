import { z } from "zod";
import { youtubeVideoIdSchema } from "./shared";

export const classSchema = z.object({
  title: z.string().trim().min(2, "Class title is required."),
  courseId: z.string().min(1, "Please select a course."),
  classDate: z.string().min(1, "Class date is required."),
  description: z.string().trim().max(1000, "Description must be under 1000 characters."),
  youtubeVideoId: youtubeVideoIdSchema,
  durationMinutes: z
    .number({ error: "Duration is required." })
    .min(5, "Duration must be at least 5 minutes.")
    .max(240, "Duration must be under 240 minutes."),
});
export type ClassFormValues = z.infer<typeof classSchema>;
