"use client";

import Link from "next/link";
import {
  School,
  CalendarRange,
  BookOpen,
  PlayCircle,
  Users,
  GraduationCap,
  UserCheck,
  TrendingUp,
  MessageCircleQuestion,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { DashboardMetricCard } from "@/components/shared/dashboard-metric-card";
import { ErrorState } from "@/components/shared/error-state";
import { EmptyState } from "@/components/shared/empty-state";
import { useAdminDashboard } from "@/features/reports/dashboard-hooks";
import { formatDateTime } from "@/lib/format";

export default function AdminDashboardPage() {
  const { data, isLoading, isError, refetch } = useAdminDashboard();

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return <ErrorState onRetry={() => refetch()} />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-foreground">Admin Dashboard</h2>
        <p className="text-sm text-muted-foreground">Organization-wide overview across all schools.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <DashboardMetricCard label="Schools" value={data.totalSchools} icon={School} />
        <DashboardMetricCard label="Batches" value={data.totalBatches} icon={CalendarRange} />
        <DashboardMetricCard label="Courses" value={data.totalCourses} icon={BookOpen} />
        <DashboardMetricCard label="Classes" value={data.totalClasses} icon={PlayCircle} />
        <DashboardMetricCard label="Students" value={data.totalStudents} icon={Users} />
        <DashboardMetricCard label="Gurus" value={data.totalGurus} icon={GraduationCap} />
        <DashboardMetricCard label="Active Students" value={data.activeStudents} icon={UserCheck} />
        <DashboardMetricCard label="Avg. Completion" value={`${data.averageCompletion}%`} icon={TrendingUp} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageCircleQuestion className="h-4 w-4" aria-hidden="true" />
              Pending Questions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold text-foreground">{data.pendingQuestions}</p>
            <Link href="/admin/qna" className="mt-2 inline-block text-sm font-medium text-primary hover:underline">
              Review Q&amp;A
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            {data.recentActivity.length === 0 ? (
              <EmptyState title="No recent activity" description="Admin actions will appear here." />
            ) : (
              <div className="divide-y divide-border">
                {data.recentActivity.map((record) => (
                  <div key={record.id} className="py-2 text-sm">
                    <p className="text-foreground">{record.description}</p>
                    <p className="text-muted-foreground">{formatDateTime(record.timestamp)}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
