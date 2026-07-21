import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatDate } from "@/lib/format";
import type { EnrichedQuestion } from "@/features/questions/hooks";

interface QuestionCardProps {
  question: EnrichedQuestion;
  href?: string;
  showStudentName?: boolean;
}

export function QuestionCard({ question, href, showStudentName = false }: QuestionCardProps) {
  const content = (
    <Card className="py-4 transition-colors hover:bg-muted/40">
      <CardContent className="px-4">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={question.status} />
          <StatusBadge status={question.visibility} />
          {question.className ? (
            <span className="truncate text-sm text-muted-foreground">{question.className}</span>
          ) : null}
        </div>
        <p className="mt-2 text-base leading-relaxed text-foreground">{question.questionText}</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
          {showStudentName ? <span>{question.studentName}</span> : null}
          <span>Asked {formatDate(question.askedAt)}</span>
        </div>
        {question.answer ? (
          <div className="mt-3 rounded-lg bg-accent/60 p-3">
            <p className="text-sm font-semibold text-accent-foreground">Guru&apos;s Answer</p>
            <p className="mt-1 text-sm leading-relaxed text-foreground">{question.answer.answerText}</p>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );

  if (!href) return content;

  return (
    <Link href={href} className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      {content}
    </Link>
  );
}
