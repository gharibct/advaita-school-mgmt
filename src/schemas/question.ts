import { z } from "zod";

export const askQuestionSchema = z.object({
  classId: z.string().optional(),
  questionText: z
    .string()
    .trim()
    .min(10, "Question must be at least 10 characters long.")
    .max(1000, "Question must be under 1000 characters."),
});
export type AskQuestionFormValues = z.infer<typeof askQuestionSchema>;

export const answerSchema = z.object({
  answerText: z
    .string()
    .trim()
    .min(5, "Answer must be at least 5 characters long.")
    .max(2000, "Answer must be under 2000 characters."),
});
export type AnswerFormValues = z.infer<typeof answerSchema>;
