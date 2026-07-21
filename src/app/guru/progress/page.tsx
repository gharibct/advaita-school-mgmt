"use client";

import { useState } from "react";
import { Users } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { StudentSummaryCard } from "@/components/guru/student-summary-card";
import { useBatches } from "@/features/batches/hooks";
import { useCourses } from "@/features/courses/hooks";
import { useGuruStudentProgress } from "@/features/progress/hooks";
import type { CourseCompletionStatus } from "@/types";

const ALL = "ALL";

export default function GuruProgressListPage() {
  const [batchId, setBatchId] = useState<string>(ALL);
  const [courseId, setCourseId] = useState<string>(ALL);
  const [completionStatus, setCompletionStatus] = useState<string>(ALL);

  const batches = useBatches();
  const courses = useCourses({ batchId: batchId === ALL ? undefined : batchId });
  const progress = useGuruStudentProgress({
    batchId: batchId === ALL ? undefined : batchId,
    courseId: courseId === ALL ? undefined : courseId,
    completionStatus: completionStatus === ALL ? undefined : (completionStatus as CourseCompletionStatus),
  });

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-semibold text-foreground">Student Progress</h2>
        <p className="text-sm text-muted-foreground">Track completion and attendance across your school.</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Select value={batchId} onValueChange={(v) => setBatchId(v ?? ALL)}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="All Batches" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All Batches</SelectItem>
            {batches.data?.map((b) => (
              <SelectItem key={b.id} value={b.id}>
                {b.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={courseId} onValueChange={(v) => setCourseId(v ?? ALL)}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="All Courses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All Courses</SelectItem>
            {courses.data?.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={completionStatus} onValueChange={(v) => setCompletionStatus(v ?? ALL)}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All Statuses</SelectItem>
            <SelectItem value="NOT_STARTED">Not Started</SelectItem>
            <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
            <SelectItem value="COMPLETED">Completed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {progress.isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-xl" />
          ))}
        </div>
      ) : progress.isError ? (
        <ErrorState onRetry={() => progress.refetch()} />
      ) : !progress.data || progress.data.length === 0 ? (
        <EmptyState icon={Users} title="No students found" description="Try adjusting your filters." />
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {progress.data.map((row) => (
            <StudentSummaryCard key={row.student.id} row={row} />
          ))}
        </div>
      )}
    </div>
  );
}
