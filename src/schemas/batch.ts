import { z } from "zod";

export const batchSchema = z.object({
  name: z.string().trim().min(3, "Batch name is required."),
  schoolId: z.string().min(1, "Please select a school."),
  startDate: z.string().min(1, "Start date is required."),
  durationYears: z
    .number({ error: "Duration is required." })
    .min(1, "Duration must be at least 1 year.")
    .max(4, "Duration must be at most 4 years."),
  description: z.string().trim().max(500, "Description must be under 500 characters."),
});
export type BatchFormValues = z.infer<typeof batchSchema>;
