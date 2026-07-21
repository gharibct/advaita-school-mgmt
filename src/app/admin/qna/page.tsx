"use client";

import { useState } from "react";
import { toast } from "sonner";
import { MessageCircleQuestion, Eye, EyeOff, Lock, Unlock, Trash2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { AnswerCard } from "@/components/shared/answer-card";
import {
  useDeleteQuestion,
  useQuestions,
  useUpdateQuestion,
  useUpdateQuestionStatus,
  useUpdateQuestionVisibility,
  type EnrichedQuestion,
} from "@/features/questions/hooks";
import { useSchools } from "@/features/schools/hooks";
import { formatDate } from "@/lib/format";
import type { QuestionStatus } from "@/types";

const ALL = "ALL";

export default function AdminQnaPage() {
  const [status, setStatus] = useState<string>(ALL);
  const [schoolId, setSchoolId] = useState<string>(ALL);
  const schools = useSchools();
  const questions = useQuestions({
    status: status === ALL ? undefined : (status as QuestionStatus),
    schoolId: schoolId === ALL ? undefined : schoolId,
  });
  const [selected, setSelected] = useState<EnrichedQuestion | undefined>();

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-semibold text-foreground">Q&amp;A Administration</h2>
        <p className="text-sm text-muted-foreground">Moderate all questions across every school.</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Select value={status} onValueChange={(v) => setStatus(v ?? ALL)}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All Statuses</SelectItem>
            <SelectItem value="OPEN">Open</SelectItem>
            <SelectItem value="ANSWERED">Answered</SelectItem>
            <SelectItem value="CLOSED">Closed</SelectItem>
          </SelectContent>
        </Select>
        <Select value={schoolId} onValueChange={(v) => setSchoolId(v ?? ALL)}>
          <SelectTrigger className="w-56">
            <SelectValue placeholder="All Schools" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All Schools</SelectItem>
            {schools.data?.map((s) => (
              <SelectItem key={s.id} value={s.id}>
                {s.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {questions.isLoading ? (
        <Skeleton className="h-96 w-full rounded-xl" />
      ) : questions.isError ? (
        <ErrorState onRetry={() => questions.refetch()} />
      ) : !questions.data || questions.data.length === 0 ? (
        <EmptyState icon={MessageCircleQuestion} title="No questions found" description="Try adjusting your filters." />
      ) : (
        <div className="rounded-xl border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Question</TableHead>
                <TableHead>Student</TableHead>
                <TableHead>School</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Visibility</TableHead>
                <TableHead>Asked</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {questions.data.map((q) => (
                <TableRow key={q.id} className="cursor-pointer" onClick={() => setSelected(q)}>
                  <TableCell className="max-w-sm truncate">{q.questionText}</TableCell>
                  <TableCell>{q.studentName}</TableCell>
                  <TableCell>{q.schoolName}</TableCell>
                  <TableCell>
                    <StatusBadge status={q.status} />
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={q.visibility} />
                  </TableCell>
                  <TableCell>{formatDate(q.askedAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <ModerationDialog question={selected} onClose={() => setSelected(undefined)} />
    </div>
  );
}

function ModerationDialog({ question, onClose }: { question?: EnrichedQuestion; onClose: () => void }) {
  const updateQuestion = useUpdateQuestion(question?.id ?? "");
  const updateStatus = useUpdateQuestionStatus(question?.id ?? "");
  const updateVisibility = useUpdateQuestionVisibility(question?.id ?? "");
  const deleteQuestion = useDeleteQuestion();
  const [editText, setEditText] = useState("");
  const [editing, setEditing] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  if (!question) return null;

  return (
    <Dialog open={!!question} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Question Details</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <StatusBadge status={question.status} />
            <StatusBadge status={question.visibility} />
          </div>
          <p className="text-sm text-muted-foreground">
            {question.studentName} &middot; {question.schoolName} &middot; {formatDate(question.askedAt)}
          </p>
          {question.className ? (
            <p className="text-sm text-muted-foreground">
              {question.courseTitle} &middot; {question.className}
            </p>
          ) : null}

          {editing ? (
            <div className="space-y-2">
              <Textarea value={editText} onChange={(e) => setEditText(e.target.value)} rows={4} />
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={() =>
                    updateQuestion.mutate(
                      { questionText: editText },
                      {
                        onSuccess: () => {
                          toast.success("Question updated.");
                          setEditing(false);
                        },
                        onError: () => toast.error("Could not update question."),
                      }
                    )
                  }
                >
                  Save
                </Button>
                <Button size="sm" variant="outline" onClick={() => setEditing(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <p className="text-base text-foreground">{question.questionText}</p>
          )}

          {question.answer ? (
            <AnswerCard answerText={question.answer.answerText} guruName={question.answer.guruName} answeredAt={question.answer.answeredAt} />
          ) : null}

          <div className="flex flex-wrap gap-2 pt-2">
            {!editing ? (
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setEditText(question.questionText);
                  setEditing(true);
                }}
              >
                Edit
              </Button>
            ) : null}
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                updateVisibility.mutate(question.visibility === "PUBLIC" ? "PRIVATE" : "PUBLIC", {
                  onSuccess: () => toast.success("Visibility updated."),
                  onError: () => toast.error("Could not update visibility."),
                })
              }
            >
              {question.visibility === "PUBLIC" ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              Mark {question.visibility === "PUBLIC" ? "Private" : "Public"}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                updateStatus.mutate(question.status === "CLOSED" ? "OPEN" : "CLOSED", {
                  onSuccess: () => toast.success("Status updated."),
                  onError: () => toast.error("Could not update status."),
                })
              }
            >
              {question.status === "CLOSED" ? <Unlock className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
              {question.status === "CLOSED" ? "Reopen" : "Close"}
            </Button>
            <Button size="sm" variant="destructive" onClick={() => setDeleteOpen(true)}>
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
          </div>
        </div>
      </DialogContent>

      <ConfirmationDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete this question?"
        description="This will permanently remove the question and its answer."
        confirmLabel="Delete"
        destructive
        loading={deleteQuestion.isPending}
        onConfirm={() =>
          deleteQuestion.mutate(question.id, {
            onSuccess: () => {
              toast.success("Question deleted.");
              setDeleteOpen(false);
              onClose();
            },
            onError: () => toast.error("Could not delete question."),
          })
        }
      />
    </Dialog>
  );
}
