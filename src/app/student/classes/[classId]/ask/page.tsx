"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { AppHeader } from "@/components/shared/app-header";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useClassDetail } from "@/features/classes/hooks";
import { useCourse } from "@/features/courses/hooks";
import { useAskQuestion } from "@/features/questions/hooks";
import { askQuestionSchema, type AskQuestionFormValues } from "@/schemas/question";

export default function AskClassDoubtPage({ params }: { params: Promise<{ classId: string }> }) {
  const { classId } = use(params);
  const router = useRouter();
  const classDetail = useClassDetail(classId);
  const course = useCourse(classDetail.data?.courseId);
  const askQuestion = useAskQuestion();

  const form = useForm<AskQuestionFormValues>({
    resolver: zodResolver(askQuestionSchema),
    defaultValues: { classId, questionText: "" },
  });

  function onSubmit(values: AskQuestionFormValues) {
    askQuestion.mutate(
      { classId, questionText: values.questionText },
      {
        onSuccess: () => {
          toast.success("Your question has been submitted.");
          router.replace(`/student/classes/${classId}`);
        },
        onError: () => toast.error("Could not submit your question. Please try again."),
      }
    );
  }

  return (
    <div>
      <AppHeader title="Ask a Doubt" showBack />
      <div className="space-y-5 px-4 py-4">
        {classDetail.isLoading ? (
          <Skeleton className="h-16 w-full rounded-xl" />
        ) : (
          <div className="rounded-xl border border-border bg-muted/40 p-4">
            <p className="text-sm text-muted-foreground">Course</p>
            <p className="font-medium text-foreground">{course.data?.title ?? "—"}</p>
            <p className="mt-2 text-sm text-muted-foreground">Class</p>
            <p className="font-medium text-foreground">{classDetail.data?.title ?? "—"}</p>
          </div>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5" noValidate>
            <FormField
              control={form.control}
              name="questionText"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Your Question</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      rows={6}
                      className="text-base"
                      placeholder="Type your question about this class here..."
                    />
                  </FormControl>
                  <FormDescription>Between 10 and 1000 characters.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="touch"
                className="flex-1"
                onClick={() => router.back()}
              >
                Cancel
              </Button>
              <Button type="submit" size="touch" className="flex-1" disabled={askQuestion.isPending}>
                {askQuestion.isPending ? "Submitting..." : "Submit"}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
