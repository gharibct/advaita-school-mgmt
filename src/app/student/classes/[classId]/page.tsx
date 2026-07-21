"use client";

import { use } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ChevronLeft, ChevronRight, HelpCircle, Check, Users } from "lucide-react";
import { AppHeader } from "@/components/shared/app-header";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/shared/error-state";
import { EmptyState } from "@/components/shared/empty-state";
import { YouTubePlayer } from "@/components/shared/youtube-player";
import { QuestionCard } from "@/components/shared/question-card";
import { useClassDetail } from "@/features/classes/hooks";
import { useClasses } from "@/features/classes/hooks";
import { useCourse } from "@/features/courses/hooks";
import { useMarkClassProgress } from "@/features/progress/hooks";
import { useQuestions } from "@/features/questions/hooks";
import { useAuthStore } from "@/stores/auth-store";
import { formatDate, formatDuration } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function StudentClassVideoPage({ params }: { params: Promise<{ classId: string }> }) {
  const { classId } = use(params);
  const user = useAuthStore((s) => s.user);
  const classDetail = useClassDetail(classId);
  const course = useCourse(classDetail.data?.courseId);
  const siblingClasses = useClasses(classDetail.data?.courseId);
  const questions = useQuestions({ classId });
  const markProgress = useMarkClassProgress();

  const isLoading = classDetail.isLoading || course.isLoading;

  if (isLoading) {
    return (
      <div>
        <AppHeader title="Class" showBack />
        <div className="space-y-4 px-4 py-4">
          <Skeleton className="aspect-video w-full rounded-xl" />
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="h-24 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (classDetail.isError || !classDetail.data) {
    return (
      <div>
        <AppHeader title="Class" showBack />
        <div className="px-4 py-4">
          <ErrorState onRetry={() => classDetail.refetch()} />
        </div>
      </div>
    );
  }

  const cls = classDetail.data;
  const ordered = (siblingClasses.data ?? []).slice().sort((a, b) => a.displayOrder - b.displayOrder);
  const currentIndex = ordered.findIndex((c) => c.id === cls.id);
  const previousClass = currentIndex > 0 ? ordered[currentIndex - 1] : null;
  const nextClass = currentIndex >= 0 && currentIndex < ordered.length - 1 ? ordered[currentIndex + 1] : null;

  const currentStatus = cls.progressStatus ?? "NOT_STARTED";
  const myQuestions = (questions.data ?? []).filter((q) => q.studentId === user?.id);
  const publicQuestions = (questions.data ?? []).filter(
    (q) => q.visibility === "PUBLIC" && q.studentId !== user?.id
  );

  function handleMark(status: "WATCHED" | "ATTENDED_IN_PERSON") {
    markProgress.mutate(
      { classId, status },
      {
        onSuccess: () => {
          toast.success(status === "WATCHED" ? "Marked as Watched." : "Marked as Attended in Person.");
        },
        onError: () => toast.error("Could not update status. Please try again."),
      }
    );
  }

  return (
    <div>
      <AppHeader title={course.data?.title ?? "Class"} showBack />
      <div className="space-y-4 px-4 py-4">
        <YouTubePlayer videoId={cls.youtubeVideoId} title={cls.title} />

        <div>
          <p className="text-sm text-muted-foreground">Class {cls.classNumber}</p>
          <h2 className="text-xl font-semibold text-foreground">{cls.title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {formatDate(cls.classDate)} &middot; {formatDuration(cls.durationMinutes)}
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="touch"
            className="flex-1"
            disabled={!previousClass}
            render={previousClass ? <Link href={`/student/classes/${previousClass.id}`} /> : undefined}
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            Previous
          </Button>
          <Button
            variant="outline"
            size="touch"
            className="flex-1"
            disabled={!nextClass}
            render={nextClass ? <Link href={`/student/classes/${nextClass.id}`} /> : undefined}
          >
            Next
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </Button>
        </div>

        <div className="rounded-xl border border-border bg-card p-4">
          <p className="mb-2 text-sm font-semibold text-foreground">Mark your progress</p>
          <div className="flex flex-col gap-2">
            <Button
              variant={currentStatus === "WATCHED" ? "default" : "outline"}
              size="touch"
              className={cn("w-full justify-start")}
              onClick={() => handleMark("WATCHED")}
              disabled={markProgress.isPending}
              aria-pressed={currentStatus === "WATCHED"}
            >
              <Check className="h-5 w-5" aria-hidden="true" />
              Mark as Watched
            </Button>
            <Button
              variant={currentStatus === "ATTENDED_IN_PERSON" ? "default" : "outline"}
              size="touch"
              className="w-full justify-start"
              onClick={() => handleMark("ATTENDED_IN_PERSON")}
              disabled={markProgress.isPending}
              aria-pressed={currentStatus === "ATTENDED_IN_PERSON"}
            >
              <Users className="h-5 w-5" aria-hidden="true" />
              Mark as Attended in Person
            </Button>
          </div>
        </div>

        <Button
          size="touch"
          variant="secondary"
          className="w-full"
          render={<Link href={`/student/classes/${classId}/ask`} />}
        >
          <HelpCircle className="h-5 w-5" aria-hidden="true" />
          Ask a Doubt
        </Button>

        <section>
          <h3 className="mb-2 text-lg font-semibold text-foreground">Your Questions on This Class</h3>
          {myQuestions.length === 0 ? (
            <EmptyState title="No questions yet" description="Questions you ask about this class will appear here." />
          ) : (
            <div className="space-y-2">
              {myQuestions.map((q) => (
                <QuestionCard key={q.id} question={q} href={`/student/qna/${q.id}`} />
              ))}
            </div>
          )}
        </section>

        <section>
          <h3 className="mb-2 text-lg font-semibold text-foreground">Public Questions on This Class</h3>
          {publicQuestions.length === 0 ? (
            <EmptyState title="No public questions yet" description="Questions others ask about this class will appear here." />
          ) : (
            <div className="space-y-2">
              {publicQuestions.map((q) => (
                <QuestionCard key={q.id} question={q} href={`/student/qna/${q.id}`} showStudentName />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
