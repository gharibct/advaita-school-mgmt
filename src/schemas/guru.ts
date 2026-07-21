import { z } from "zod";
import { emailSchema, mobileSchema } from "./shared";

export const guruSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required."),
  email: emailSchema,
  mobileNumber: mobileSchema,
  schoolId: z.string().min(1, "Please select a school."),
});
export type GuruFormValues = z.infer<typeof guruSchema>;
