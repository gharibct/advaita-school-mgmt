"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Pencil, Trash2, Eye, EyeOff, Lock, Unlock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { StatusBadge } from "@/components/shared/status-badge";
import { ErrorState } from "@/components/shared/error-state";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { AnswerCard } from "@/components/shared/answer-card";
import {
  useAnswerQuestion,
  useDeleteQuestion,
  useQuestion,
  useUpdateQuestion,
  useUpdateQuestionStatus,
  useUpdateQuestionVisibility,
} from "@/features/questions/hooks";
import { answerSchema, type AnswerFormValues } from "@/schemas/question";
import { formatDate } from "@/lib/format";

function AnswerForm({ questionId, initialText }: { questionId: string; initialText?: string }) {
  const answerQuestion = useAnswerQuestion(questionId);
  const form = useForm<AnswerFormValues>({
    resolver: zodResolver(answerSchema),
    defaultValues: { answerText: initialText ?? "" },
  });

  function onSubmit(values: AnswerFormValues) {
    answerQuestion.mutate(values, {
      onSuccess: () => toast.success("Answer submitted."),
      onError: () => toast.error("Could not submit answer. Please try again."),
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{initialText ? "Edit Your Answer" : "Answer This Question"}</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3" noValidate>
            <FormField
              control={form.control}
              name="answerText"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="sr-only">Answer</FormLabel>
                  <FormControl>
                    <Textarea {...field} rows={5} placeholder="Write your answer here..." />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={answerQuestion.isPending}>
              {answerQuestion.isPending ? "Submitting..." : initialText ? "Update Answer" : "Submit Answer"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

export default function GuruQuestionDetailsPage({ params }: { params: Promise<{ questionId: string }> }) {
  const { questionId } = use(params);
  const router = useRouter();
  const { data, isLoading, isError, refetch } = useQuestion(questionId);
  const updateQuestion = useUpdateQuestion(questionId);
  const updateStatus = useUpdateQuestionStatus(questionId);
  const updateVisibility = useUpdateQuestionVisibility(questionId);
  const deleteQuestion = useDeleteQuestion();

  const [editing, setEditing] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editText, setEditText] = useState("");

  if (isLoading) return <Skeleton className="h-96 w-full rounded-xl" />;
  if (isError || !data) return <ErrorState onRetry={() => refetch()} />;

  function startEditing() {
    setEditText(data!.questionText);
    setEditing(true);
  }

  function saveEdit() {
    if (editText.trim().length < 10) {
      toast.error("Question must be at least 10 characters long.");
      return;
    }
    updateQuestion.mutate(
      { questionText: editText },
      {
        onSuccess: () => {
          toast.success("Question updated.");
          setEditing(false);
        },
        onError: () => toast.error("Could not update question."),
      }
    );
  }

  function handleDelete() {
    deleteQuestion.mutate(questionId, {
      onSuccess: () => {
        toast.success("Question deleted.");
        router.replace("/guru/qna");
      },
      onError: () => toast.error("Could not delete question."),
    });
  }

  function toggleVisibility() {
    const next = data!.visibility === "PUBLIC" ? "PRIVATE" : "PUBLIC";
    updateVisibility.mutate(next, {
      onSuccess: () => toast.success(next === "PUBLIC" ? "Question marked Public." : "Question marked Private."),
      onError: () => toast.error("Could not update visibility."),
    });
  }

  function toggleClosed() {
    const next = data!.status === "CLOSED" ? "OPEN" : "CLOSED";
    updateStatus.mutate(next, {
      onSuccess: () => toast.success(next === "CLOSED" ? "Question closed." : "Question reopened."),
      onError: () => toast.error("Could not update status."),
    });
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status={data.status} />
        <StatusBadge status={data.visibility} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Question</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid gap-1 text-sm text-muted-foreground sm:grid-cols-2">
            <p>
              Student: <span className="font-medium text-foreground">{data.studentName}</span>
            </p>
            <p>
              Asked: <span className="font-medium text-foreground">{formatDate(data.askedAt)}</span>
            </p>
            {data.schoolName ? (
              <p>
                School: <span className="font-medium text-foreground">{data.schoolName}</span>
              </p>
            ) : null}
            {data.courseTitle ? (
              <p>
                Course: <span className="font-medium text-foreground">{data.courseTitle}</span>
              </p>
            ) : null}
            {data.className ? (
              <p>
                Class: <span className="font-medium text-foreground">{data.className}</span>
              </p>
            ) : null}
          </div>

          {editing ? (
            <div className="space-y-2">
              <Textarea value={editText} onChange={(e) => setEditText(e.target.value)} rows={4} />
              <div className="flex gap-2">
                <Button size="sm" onClick={saveEdit} disabled={updateQuestion.isPending}>
                  Save
                </Button>
                <Button size="sm" variant="outline" onClick={() => setEditing(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <p className="text-base leading-relaxed text-foreground">{data.questionText}</p>
          )}

          <div className="flex flex-wrap gap-2 pt-2">
            {!editing ? (
              <Button size="sm" variant="outline" onClick={startEditing}>
                <Pencil className="h-4 w-4" />
                Edit
              </Button>
            ) : null}
            <Button size="sm" variant="outline" onClick={toggleVisibility} disabled={updateVisibility.isPending}>
              {data.visibility === "PUBLIC" ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              Mark {data.visibility === "PUBLIC" ? "Private" : "Public"}
            </Button>
            <Button size="sm" variant="outline" onClick={toggleClosed} disabled={updateStatus.isPending}>
              {data.status === "CLOSED" ? <Unlock className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
              {data.status === "CLOSED" ? "Reopen" : "Close"}
            </Button>
            <Button size="sm" variant="destructive" onClick={() => setDeleteOpen(true)}>
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
          </div>
        </CardContent>
      </Card>

      {data.answer ? (
        <AnswerCard answerText={data.answer.answerText} guruName={data.answer.guruName} answeredAt={data.answer.answeredAt} />
      ) : null}

      <AnswerForm questionId={questionId} initialText={data.answer?.answerText} />

      <ConfirmationDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete this question?"
        description="This will permanently remove the question and its answer. This action cannot be undone."
        confirmLabel="Delete"
        destructive
        loading={deleteQuestion.isPending}
        onConfirm={handleDelete}
      />
    </div>
  );
}
