import { z } from "zod";
import { youtubeVideoIdSchema } from "./shared";

export const videoSchema = z.object({
  title: z.string().trim().min(2, "Video title is required."),
  youtubeVideoId: youtubeVideoIdSchema,
  durationMinutes: z
    .number({ error: "Duration is required." })
    .min(5, "Duration must be at least 5 minutes.")
    .max(240, "Duration must be under 240 minutes."),
  originalClassDate: z.string().min(1, "Original class date is required."),
  description: z.string().trim().max(1000),
});
export type VideoFormValues = z.infer<typeof videoSchema>;
