import { z } from "zod";

export const batchSchema = z
  .object({
    name: z.string().trim().min(3, "Batch name is required."),
    schoolId: z.string().min(1, "Please select a school."),
    startDate: z.string().min(1, "Start date is required."),
    endDate: z.string().min(1, "End date is required."),
    description: z.string().trim().max(500, "Description must be under 500 characters."),
  })
  .refine((data) => new Date(data.endDate) >= new Date(data.startDate), {
    message: "End date must not be before start date.",
    path: ["endDate"],
  });
export type BatchFormValues = z.infer<typeof batchSchema>;
