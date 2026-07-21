"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { MessageCircleQuestion, Plus } from "lucide-react";
import { AppHeader } from "@/components/shared/app-header";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { QuestionCard } from "@/components/shared/question-card";
import { useAskQuestion, useQuestions } from "@/features/questions/hooks";
import { askQuestionSchema, type AskQuestionFormValues } from "@/schemas/question";
import { cn } from "@/lib/utils";

const FILTERS = [
  { key: "public", label: "All Public" },
  { key: "mine", label: "My Questions" },
  { key: "open", label: "Open" },
  { key: "answered", label: "Answered" },
] as const;

type FilterKey = (typeof FILTERS)[number]["key"];

function GeneralQnaInner() {
  const searchParams = useSearchParams();
  const initialFilter = FILTERS.find((f) => f.key === searchParams.get("filter"))?.key ?? "public";
  const [filter, setFilter] = useState<FilterKey>(initialFilter);
  const [askOpen, setAskOpen] = useState(false);

  const queryParams =
    filter === "public"
      ? { scope: "public" as const }
      : filter === "mine"
        ? { scope: "mine" as const }
        : filter === "open"
          ? { scope: "all" as const, status: "OPEN" as const }
          : { scope: "all" as const, status: "ANSWERED" as const };

  const questions = useQuestions(queryParams);
  const askQuestion = useAskQuestion();

  const form = useForm<AskQuestionFormValues>({
    resolver: zodResolver(askQuestionSchema),
    defaultValues: { questionText: "" },
  });

  function onSubmit(values: AskQuestionFormValues) {
    askQuestion.mutate(
      { questionText: values.questionText },
      {
        onSuccess: () => {
          toast.success("Your question has been submitted.");
          form.reset();
          setAskOpen(false);
        },
        onError: () => toast.error("Could not submit your question. Please try again."),
      }
    );
  }

  return (
    <div>
      <AppHeader title="General Q&A" />
      <div className="space-y-4 px-4 py-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter questions">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              aria-pressed={filter === f.key}
              className={cn(
                "min-h-11 rounded-full border px-4 text-sm font-medium transition-colors",
                filter === f.key
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-foreground hover:bg-muted"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        <Button size="touch" className="w-full" onClick={() => setAskOpen(true)}>
          <Plus className="h-5 w-5" aria-hidden="true" />
          Ask a General Question
        </Button>

        {questions.isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-28 w-full rounded-xl" />
            <Skeleton className="h-28 w-full rounded-xl" />
          </div>
        ) : questions.isError ? (
          <ErrorState onRetry={() => questions.refetch()} />
        ) : !questions.data || questions.data.length === 0 ? (
          <EmptyState
            icon={MessageCircleQuestion}
            title="No questions found"
            description="Try a different filter, or ask a new question."
          />
        ) : (
          <div className="space-y-2">
            {questions.data.map((q) => (
              <QuestionCard key={q.id} question={q} href={`/student/qna/${q.id}`} showStudentName={filter !== "mine"} />
            ))}
          </div>
        )}
      </div>

      <Sheet open={askOpen} onOpenChange={setAskOpen}>
        <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Ask a General Question</SheetTitle>
            <SheetDescription>Your question will be visible only to you and the Guru unless it is marked public.</SheetDescription>
          </SheetHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 px-4" noValidate>
              <FormField
                control={form.control}
                name="questionText"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Your Question</FormLabel>
                    <FormControl>
                      <Textarea {...field} rows={5} className="text-base" placeholder="Type your question here..." />
                    </FormControl>
                    <FormDescription>Between 10 and 1000 characters.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </form>
          </Form>
          <SheetFooter>
            <Button size="touch" onClick={form.handleSubmit(onSubmit)} disabled={askQuestion.isPending}>
              {askQuestion.isPending ? "Submitting..." : "Submit Question"}
            </Button>
            <Button size="touch" variant="outline" onClick={() => setAskOpen(false)}>
              Cancel
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}

export default function GeneralQnaPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
      <GeneralQnaInner />
    </Suspense>
  );
}
