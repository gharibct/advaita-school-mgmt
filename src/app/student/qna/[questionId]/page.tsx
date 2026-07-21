"use client";

import { use } from "react";
import Link from "next/link";
import { AppHeader } from "@/components/shared/app-header";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { ErrorState } from "@/components/shared/error-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { AnswerCard } from "@/components/shared/answer-card";
import { Button } from "@/components/ui/button";
import { useQuestion } from "@/features/questions/hooks";
import { formatDate } from "@/lib/format";

export default function StudentQuestionDetailsPage({
  params,
}: {
  params: Promise<{ questionId: string }>;
}) {
  const { questionId } = use(params);
  const { data, isLoading, isError, refetch } = useQuestion(questionId);

  return (
    <div>
      <AppHeader title="Question Details" showBack />
      <div className="space-y-4 px-4 py-4">
        {isLoading ? (
          <Skeleton className="h-40 w-full rounded-xl" />
        ) : isError || !data ? (
          <ErrorState onRetry={() => refetch()} />
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={data.status} />
              <StatusBadge status={data.visibility} />
            </div>

            <Card className="py-4">
              <CardContent className="px-4">
                {data.className ? (
                  <p className="mb-2 text-sm text-muted-foreground">
                    {data.courseTitle} &middot; {data.className}
                  </p>
                ) : (
                  <p className="mb-2 text-sm text-muted-foreground">General Question</p>
                )}
                <p className="text-base leading-relaxed text-foreground">{data.questionText}</p>
                <p className="mt-3 text-sm text-muted-foreground">Asked {formatDate(data.askedAt)}</p>
              </CardContent>
            </Card>

            {data.answer ? (
              <AnswerCard
                answerText={data.answer.answerText}
                guruName={data.answer.guruName}
                answeredAt={data.answer.answeredAt}
              />
            ) : (
              <div className="rounded-xl border border-dashed border-border p-4 text-center text-sm text-muted-foreground">
                Your Guru has not answered this question yet.
              </div>
            )}

            {data.classId ? (
              <Button variant="outline" size="touch" className="w-full" render={<Link href={`/student/classes/${data.classId}`} />}>
                View Related Class
              </Button>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
