import { z } from "zod";
import { emailSchema, mobileSchema } from "./shared";

export const schoolSchema = z.object({
  name: z.string().trim().min(3, "School name is required."),
  shortName: z.string().trim().min(2, "Short name is required.").max(20, "Short name must be under 20 characters."),
  description: z.string().trim().min(1, "Description is required.").max(500, "Description must be under 500 characters."),
  location: z.string().trim().min(1, "Location is required."),
  contactEmail: emailSchema,
  contactPhone: mobileSchema,
});
export type SchoolFormValues = z.infer<typeof schoolSchema>;
