"use client";

import Link from "next/link";
import { School, Users, BookOpen, TrendingUp, MessageCircleQuestion, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { DashboardMetricCard } from "@/components/shared/dashboard-metric-card";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { ProgressIndicator } from "@/components/shared/progress-indicator";
import { useGuruDashboard } from "@/features/reports/dashboard-hooks";
import { formatDate } from "@/lib/format";

export default function GuruDashboardPage() {
  const { data, isLoading, isError, refetch } = useGuruDashboard();

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (isError || !data) {
    return <ErrorState onRetry={() => refetch()} />;
  }

  const attendanceTotal = data.attendanceSummary.watched + data.attendanceSummary.attendedInPerson;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-muted-foreground">Assigned School</p>
        <h2 className="text-2xl font-semibold text-foreground">{data.school?.name ?? "—"}</h2>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <DashboardMetricCard label="Batches" value={data.totalBatches} icon={School} />
        <DashboardMetricCard label="Students" value={data.totalStudents} icon={Users} />
        <DashboardMetricCard label="Courses" value={data.totalCourses} icon={BookOpen} />
        <DashboardMetricCard label="Avg. Completion" value={`${data.averageCompletion}%`} icon={TrendingUp} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Attendance Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <ProgressIndicator
              percentage={attendanceTotal === 0 ? 0 : (data.attendanceSummary.watched / attendanceTotal) * 100}
              label="Watched Online"
              size="sm"
            />
            <ProgressIndicator
              percentage={
                attendanceTotal === 0 ? 0 : (data.attendanceSummary.attendedInPerson / attendanceTotal) * 100
              }
              label="Attended in Person"
              size="sm"
            />
            <p className="text-sm text-muted-foreground">
              {data.attendanceSummary.totalClasses} total class-student records across the school.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageCircleQuestion className="h-4 w-4" aria-hidden="true" />
              Pending Questions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold text-foreground">{data.pendingQuestions}</p>
            <Link href="/guru/qna" className="mt-2 inline-block text-sm font-medium text-primary hover:underline">
              Go to Q&amp;A Inbox
            </Link>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-warning" aria-hidden="true" />
            Students Requiring Attention
          </CardTitle>
        </CardHeader>
        <CardContent>
          {data.studentsRequiringAttention.length === 0 ? (
            <EmptyState title="All caught up" description="No students with low completion at this time." />
          ) : (
            <div className="divide-y divide-border">
              {data.studentsRequiringAttention.map((s) => (
                <Link
                  key={s.id}
                  href={`/guru/progress/${s.id}`}
                  className="flex items-center justify-between py-3 text-sm hover:bg-muted/40"
                >
                  <span className="font-medium text-foreground">{s.fullName}</span>
                  <span className="text-muted-foreground">{s.percentage}% complete</span>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recently Answered Questions</CardTitle>
        </CardHeader>
        <CardContent>
          {data.recentlyAnswered.length === 0 ? (
            <EmptyState title="No answers yet" description="Answered questions will appear here." />
          ) : (
            <div className="divide-y divide-border">
              {data.recentlyAnswered.map((item, i) => (
                <div key={i} className="py-3">
                  <p className="text-sm text-foreground">{item.question?.questionText}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Answered {formatDate(item.answer.answeredAt)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
