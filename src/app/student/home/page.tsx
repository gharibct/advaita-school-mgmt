"use client";

import Link from "next/link";
import { PlayCircle, GraduationCap, Settings2, Radio } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AppHeader } from "@/components/shared/app-header";
import { ProgressIndicator } from "@/components/shared/progress-indicator";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { CourseCard } from "@/components/student/course-card";
import { useStudentDashboard } from "@/features/reports/dashboard-hooks";
import { useQuestions } from "@/features/questions/hooks";
import { useAuthStore } from "@/stores/auth-store";
import { formatDate, formatDuration } from "@/lib/format";

export default function StudentHomePage() {
  const user = useAuthStore((s) => s.user);
  const { data, isLoading, isError, refetch } = useStudentDashboard();
  const myQuestions = useQuestions({ scope: "mine" });

  const pendingQuestions = myQuestions.data?.filter((q) => q.status === "OPEN").length ?? 0;
  const answeredQuestions = myQuestions.data?.filter((q) => q.status === "ANSWERED").length ?? 0;

  const continueLearningProgress = data?.continueLearning
    ? data.courseCards.find((c) => c.course.title === data.continueLearning?.courseTitle)?.percentage
    : undefined;

  return (
    <div>
      <AppHeader
        title="Vedanta Learning"
        rightSlot={
          <Button variant="ghost" size="touch-icon" aria-label="Font size settings" render={<Link href="/student/profile" />}>
            <Settings2 className="h-5 w-5" />
          </Button>
        }
      />

      <div className="space-y-4 px-4 py-4">
        <div>
          <h2 className="text-xl font-semibold text-foreground">
            Hari Om, {user?.fullName.split(" ")[0] ?? "Student"}
          </h2>
          {isLoading ? (
            <Skeleton className="mt-1 h-5 w-56" />
          ) : data ? (
            <p className="mt-0.5 text-base text-muted-foreground">
              {data.school?.name} &middot; {data.batch?.name}
            </p>
          ) : null}
        </div>

        {isLoading ? (
          <Skeleton className="h-40 w-full rounded-xl" />
        ) : isError ? (
          <ErrorState onRetry={() => refetch()} />
        ) : data ? (
          <>
            {data.continueLearning ? (
              <Card className="border-2 border-primary/30 bg-primary/5 py-5 shadow-md shadow-primary/10">
                <CardContent className="space-y-3 px-4">
                  <p className="text-sm font-semibold tracking-wide text-primary uppercase">Continue Learning</p>
                  <div>
                    <p className="text-sm text-muted-foreground">{data.continueLearning.courseTitle}</p>
                    <p className="mt-0.5 text-xl leading-snug font-semibold text-foreground">
                      {data.continueLearning.class.title}
                    </p>
                    <p className="mt-1.5 text-sm text-muted-foreground">
                      Chapter {data.continueLearning.class.classNumber} &middot;{" "}
                      {formatDuration(data.continueLearning.class.durationMinutes)}
                    </p>
                  </div>
                  {continueLearningProgress != null ? (
                    <ProgressIndicator percentage={continueLearningProgress} hideLabel size="sm" />
                  ) : null}
                  <Button
                    size="touch"
                    className="h-12 w-full text-base font-semibold"
                    render={<Link href={`/student/classes/${data.continueLearning.class.id}`} />}
                  >
                    <PlayCircle className="h-5 w-5" aria-hidden="true" />
                    Continue Watching
                  </Button>
                </CardContent>
              </Card>
            ) : null}

            {data.liveClassToday ? (
              <Card className="py-3">
                <CardContent className="flex items-center justify-between gap-3 px-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-destructive/10">
                      <Radio className="h-5 w-5 text-destructive" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-destructive">
                        Live Today &middot; {data.liveClassToday.time}
                      </p>
                      <p className="truncate text-base font-medium text-foreground">
                        {data.liveClassToday.courseTitle}
                      </p>
                    </div>
                  </div>
                  <Button size="touch" variant="outline" className="shrink-0">
                    Join Live
                  </Button>
                </CardContent>
              </Card>
            ) : null}

            <Card size="sm" className="py-3">
              <CardContent className="px-4">
                <ProgressIndicator percentage={data.overallPercentage} label="Overall completion" />
                <p className="mt-1.5 text-sm text-muted-foreground">
                  {data.completedClasses} of {data.totalClasses} classes completed
                </p>
              </CardContent>
            </Card>

            <Card size="sm" className="py-3">
              <CardContent className="flex items-center justify-between gap-3 px-4">
                <div>
                  <p className="text-base font-semibold text-foreground">My Questions</p>
                  <p className="mt-0.5 text-base text-muted-foreground">
                    Pending: {pendingQuestions} &middot; Answered: {answeredQuestions}
                  </p>
                </div>
                <Link href="/student/qna?filter=mine" className="shrink-0 text-sm font-medium text-primary hover:underline">
                  View All &rarr;
                </Link>
              </CardContent>
            </Card>

            {data.pendingClasses.length > 0 ? (
              <section>
                <h3 className="mb-2 text-lg font-semibold text-foreground">Pending Classes</h3>
                <div className="space-y-2">
                  {data.pendingClasses.slice(0, 3).map(({ class: cls, courseTitle }) => (
                    <Link key={cls.id} href={`/student/classes/${cls.id}`}>
                      <Card className="py-3 transition-colors hover:bg-muted/40">
                        <CardContent className="px-4">
                          <p className="text-sm text-muted-foreground">{courseTitle}</p>
                          <p className="text-base font-medium text-foreground">{cls.title}</p>
                          <p className="text-sm text-muted-foreground">
                            {formatDate(cls.classDate)} &middot; {formatDuration(cls.durationMinutes)}
                          </p>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              </section>
            ) : null}

            {data.recentClasses.length > 0 ? (
              <section>
                <h3 className="mb-2 text-lg font-semibold text-foreground">Recent Classes</h3>
                <div className="space-y-2">
                  {data.recentClasses.slice(0, 3).map(({ class: cls, courseTitle }) => (
                    <Link key={cls.id} href={`/student/classes/${cls.id}`}>
                      <Card className="py-3 transition-colors hover:bg-muted/40">
                        <CardContent className="flex items-center justify-between gap-2 px-4">
                          <div>
                            <p className="text-sm text-muted-foreground">{courseTitle}</p>
                            <p className="font-medium text-foreground">{cls.title}</p>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              </section>
            ) : null}

            <section>
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-foreground">Your Courses</h3>
                <Link href="/student/courses" className="text-sm font-medium text-primary hover:underline">
                  View all
                </Link>
              </div>
              {data.courseCards.length === 0 ? (
                <EmptyState
                  icon={GraduationCap}
                  title="No courses yet"
                  description="Courses assigned to your batch will appear here once available."
                />
              ) : (
                <div className="space-y-3">
                  {data.courseCards.slice(0, 3).map((c) => (
                    <CourseCard
                      key={c.course.id}
                      course={c.course}
                      total={c.total}
                      completed={c.completed}
                      percentage={c.percentage}
                      completionStatus={c.completionStatus}
                    />
                  ))}
                </div>
              )}
            </section>

            <section>
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-foreground">Latest Public Q&amp;A</h3>
                <Link href="/student/qna" className="text-sm font-medium text-primary hover:underline">
                  View all
                </Link>
              </div>
              {data.publicQuestions.length === 0 ? (
                <EmptyState title="No public questions yet" description="Questions answered by the Guru will appear here." />
              ) : (
                <div className="space-y-2">
                  {data.publicQuestions.slice(0, 3).map((q) => (
                    <Link key={q.id} href={`/student/qna/${q.id}`}>
                      <Card className="py-3 transition-colors hover:bg-muted/40">
                        <CardContent className="px-4">
                          <div className="mb-1 flex items-center gap-2">
                            <StatusBadge status={q.hasAnswer ? "ANSWERED" : "OPEN"} />
                            <span className="text-sm text-muted-foreground">{formatDate(q.askedAt)}</span>
                          </div>
                          <p className="line-clamp-2 text-sm text-foreground">{q.questionText}</p>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </>
        ) : null}
      </div>
    </div>
  );
}
