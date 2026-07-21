import { z } from "zod";
import { emailSchema, mobileSchema } from "./shared";

export const studentSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required."),
  email: emailSchema,
  mobileNumber: mobileSchema,
  dateOfBirth: z.string().optional(),
  batchId: z.string().min(1, "Please assign the student to a batch."),
});
export type StudentFormValues = z.infer<typeof studentSchema>;
