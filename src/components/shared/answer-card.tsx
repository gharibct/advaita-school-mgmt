import { Card, CardContent } from "@/components/ui/card";
import { formatDate } from "@/lib/format";

interface AnswerCardProps {
  answerText: string;
  guruName: string;
  answeredAt: string;
}

export function AnswerCard({ answerText, guruName, answeredAt }: AnswerCardProps) {
  return (
    <Card className="border-accent bg-accent/40 py-4">
      <CardContent className="px-4">
        <p className="text-sm font-semibold text-accent-foreground">Answered by {guruName}</p>
        <p className="mt-1.5 text-base leading-relaxed text-foreground">{answerText}</p>
        <p className="mt-2 text-sm text-muted-foreground">{formatDate(answeredAt)}</p>
      </CardContent>
    </Card>
  );
}
