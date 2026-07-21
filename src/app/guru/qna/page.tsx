"use client";

import { useState } from "react";
import Link from "next/link";
import { MessageCircleQuestion } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { useQuestions } from "@/features/questions/hooks";
import { formatDate } from "@/lib/format";
import type { QuestionStatus } from "@/types";

const TABS: { value: QuestionStatus | "ALL"; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "OPEN", label: "Pending" },
  { value: "ANSWERED", label: "Answered" },
  { value: "CLOSED", label: "Closed" },
];

export default function GuruQnaInboxPage() {
  const [status, setStatus] = useState<QuestionStatus | "ALL">("OPEN");
  const questions = useQuestions(status === "ALL" ? {} : { status });

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-semibold text-foreground">Q&amp;A Inbox</h2>
        <p className="text-sm text-muted-foreground">Class-specific doubts and general questions from your school.</p>
      </div>

      <Tabs value={status} onValueChange={(v) => setStatus(v as QuestionStatus | "ALL")}>
        <TabsList>
          {TABS.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {questions.isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-xl" />
          ))}
        </div>
      ) : questions.isError ? (
        <ErrorState onRetry={() => questions.refetch()} />
      ) : !questions.data || questions.data.length === 0 ? (
        <EmptyState icon={MessageCircleQuestion} title="No questions here" description="Nothing to show for this filter." />
      ) : (
        <div className="space-y-2">
          {questions.data.map((q) => (
            <Link key={q.id} href={`/guru/qna/${q.id}`}>
              <Card className="py-3 transition-colors hover:bg-muted/40">
                <CardContent className="flex flex-wrap items-start justify-between gap-2 px-4">
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <StatusBadge status={q.status} />
                      <StatusBadge status={q.visibility} />
                      <span className="text-sm text-muted-foreground">
                        {q.type === "CLASS_SPECIFIC" ? "Class Doubt" : "General"} &middot; {q.studentName}
                      </span>
                    </div>
                    <p className="line-clamp-2 text-sm text-foreground">{q.questionText}</p>
                    {q.className ? (
                      <p className="mt-1 text-sm text-muted-foreground">
                        {q.courseTitle} &middot; {q.className}
                      </p>
                    ) : null}
                  </div>
                  <span className="shrink-0 text-sm text-muted-foreground">{formatDate(q.askedAt)}</span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
