"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { SimpleBarRow } from "@/components/admin/simple-bar-row";
import {
  useClassWiseCompletion,
  useCompletionByBatch,
  useCompletionByCourse,
  useCompletionBySchool,
  usePendingGuruResponses,
  usePendingStudents,
  useQnaStatusSummary,
  useWatchedVsAttended,
} from "@/features/reports/hooks";
import { useCourses } from "@/features/courses/hooks";

export default function AdminReportsPage() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-semibold text-foreground">Reports</h2>
        <p className="text-sm text-muted-foreground">Completion, attendance and Q&amp;A insights across the organization.</p>
      </div>

      <Tabs defaultValue="school">
        <TabsList className="flex-wrap">
          <TabsTrigger value="school">By School</TabsTrigger>
          <TabsTrigger value="batch">By Batch</TabsTrigger>
          <TabsTrigger value="course">By Course</TabsTrigger>
          <TabsTrigger value="class">Class-wise</TabsTrigger>
          <TabsTrigger value="attendance">Watched vs Attended</TabsTrigger>
          <TabsTrigger value="pending">Pending Students</TabsTrigger>
          <TabsTrigger value="qna">Q&amp;A Summary</TabsTrigger>
          <TabsTrigger value="guru">Pending Guru Responses</TabsTrigger>
        </TabsList>

        <TabsContent value="school">
          <CompletionBySchoolReport />
        </TabsContent>
        <TabsContent value="batch">
          <CompletionByBatchReport />
        </TabsContent>
        <TabsContent value="course">
          <CompletionByCourseReport />
        </TabsContent>
        <TabsContent value="class">
          <ClassWiseCompletionReport />
        </TabsContent>
        <TabsContent value="attendance">
          <WatchedVsAttendedReport />
        </TabsContent>
        <TabsContent value="pending">
          <PendingStudentsReport />
        </TabsContent>
        <TabsContent value="qna">
          <QnaStatusReport />
        </TabsContent>
        <TabsContent value="guru">
          <PendingGuruResponsesReport />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function CompletionBySchoolReport() {
  const { data, isLoading, isError, refetch } = useCompletionBySchool();
  if (isLoading) return <Skeleton className="h-64 w-full rounded-xl" />;
  if (isError) return <ErrorState onRetry={() => refetch()} />;
  if (!data || data.length === 0) return <EmptyState title="No data" description="No school completion data available." />;
  return (
    <Card>
      <CardHeader>
        <CardTitle>Student Completion by School</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {data.map((row) => (
          <SimpleBarRow key={row.schoolId} label={`${row.schoolName} (${row.studentCount} students)`} value={row.averageCompletion} maxValue={100} displayValue={`${row.averageCompletion}%`} />
        ))}
      </CardContent>
    </Card>
  );
}

function CompletionByBatchReport() {
  const { data, isLoading, isError, refetch } = useCompletionByBatch();
  if (isLoading) return <Skeleton className="h-64 w-full rounded-xl" />;
  if (isError) return <ErrorState onRetry={() => refetch()} />;
  if (!data || data.length === 0) return <EmptyState title="No data" description="No batch completion data available." />;
  return (
    <Card>
      <CardHeader>
        <CardTitle>Student Completion by Batch</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {data.map((row) => (
          <SimpleBarRow key={row.batchId} label={`${row.batchName} (${row.studentCount} students)`} value={row.averageCompletion} maxValue={100} displayValue={`${row.averageCompletion}%`} />
        ))}
      </CardContent>
    </Card>
  );
}

function CompletionByCourseReport() {
  const { data, isLoading, isError, refetch } = useCompletionByCourse();
  if (isLoading) return <Skeleton className="h-64 w-full rounded-xl" />;
  if (isError) return <ErrorState onRetry={() => refetch()} />;
  if (!data || data.length === 0) return <EmptyState title="No data" description="No course completion data available." />;
  return (
    <Card>
      <CardHeader>
        <CardTitle>Student Completion by Course</CardTitle>
      </CardHeader>
      <CardContent className="max-h-[28rem] space-y-4 overflow-y-auto">
        {data.map((row) => (
          <SimpleBarRow key={row.courseId} label={row.courseTitle} value={row.averageCompletion} maxValue={100} displayValue={`${row.averageCompletion}%`} />
        ))}
      </CardContent>
    </Card>
  );
}

function ClassWiseCompletionReport() {
  const courses = useCourses();
  const [courseId, setCourseId] = useState<string>("");
  const { data, isLoading, isError, refetch } = useClassWiseCompletion(courseId);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Class-wise Completion</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Select value={courseId} onValueChange={(v) => setCourseId(v ?? "")}>
          <SelectTrigger className="w-72">
            <SelectValue placeholder="Select a course" />
          </SelectTrigger>
          <SelectContent>
            {courses.data?.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {!courseId ? (
          <p className="text-sm text-muted-foreground">Select a course to view class-wise completion.</p>
        ) : isLoading ? (
          <Skeleton className="h-48 w-full rounded-xl" />
        ) : isError ? (
          <ErrorState onRetry={() => refetch()} />
        ) : !data || data.length === 0 ? (
          <EmptyState title="No data" description="No classes found for this course." />
        ) : (
          <div className="space-y-3">
            {data.map((row) => (
              <SimpleBarRow
                key={row.classId}
                label={`${row.classNumber}. ${row.classTitle}`}
                value={row.completed}
                maxValue={row.totalStudents || 1}
                displayValue={`${row.completed}/${row.totalStudents}`}
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function WatchedVsAttendedReport() {
  const { data, isLoading, isError, refetch } = useWatchedVsAttended();
  if (isLoading) return <Skeleton className="h-48 w-full rounded-xl" />;
  if (isError) return <ErrorState onRetry={() => refetch()} />;
  if (!data) return null;
  const max = Math.max(data.watched, data.attendedInPerson, data.notStarted, 1);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Watched Online vs Attended in Person</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <SimpleBarRow label="Watched Online" value={data.watched} maxValue={max} />
        <SimpleBarRow label="Attended in Person" value={data.attendedInPerson} maxValue={max} />
        <SimpleBarRow label="Not Started" value={data.notStarted} maxValue={max} />
      </CardContent>
    </Card>
  );
}

function PendingStudentsReport() {
  const { data, isLoading, isError, refetch } = usePendingStudents();
  if (isLoading) return <Skeleton className="h-64 w-full rounded-xl" />;
  if (isError) return <ErrorState onRetry={() => refetch()} />;
  if (!data || data.length === 0) return <EmptyState title="No pending students" description="Every student has meaningful progress." />;
  return (
    <Card>
      <CardHeader>
        <CardTitle>Students with Low Completion (below 30%)</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student</TableHead>
              <TableHead>Batch</TableHead>
              <TableHead>Completion</TableHead>
              <TableHead>Pending Classes</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row) => (
              <TableRow key={row.studentId}>
                <TableCell className="font-medium text-foreground">{row.studentName}</TableCell>
                <TableCell>{row.batchName}</TableCell>
                <TableCell>{row.percentage}%</TableCell>
                <TableCell>{row.pending}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

function QnaStatusReport() {
  const { data, isLoading, isError, refetch } = useQnaStatusSummary();
  if (isLoading) return <Skeleton className="h-64 w-full rounded-xl" />;
  if (isError) return <ErrorState onRetry={() => refetch()} />;
  if (!data) return null;
  const max = Math.max(data.open, data.answered, data.closed, 1);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Q&amp;A Status Summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <SimpleBarRow label="Open" value={data.open} maxValue={max} />
        <SimpleBarRow label="Answered" value={data.answered} maxValue={max} />
        <SimpleBarRow label="Closed" value={data.closed} maxValue={max} />
        <p className="text-sm text-muted-foreground">
          {data.classSpecific} class-specific &middot; {data.general} general &middot; {data.publicCount} public &middot;{" "}
          {data.privateCount} private
        </p>
      </CardContent>
    </Card>
  );
}

function PendingGuruResponsesReport() {
  const { data, isLoading, isError, refetch } = usePendingGuruResponses();
  if (isLoading) return <Skeleton className="h-64 w-full rounded-xl" />;
  if (isError) return <ErrorState onRetry={() => refetch()} />;
  if (!data || data.length === 0) return <EmptyState title="No data" description="No schools found." />;
  return (
    <Card>
      <CardHeader>
        <CardTitle>Pending Guru Responses</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>School</TableHead>
              <TableHead>Guru</TableHead>
              <TableHead>Pending Questions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row) => (
              <TableRow key={row.schoolId}>
                <TableCell className="font-medium text-foreground">{row.schoolName}</TableCell>
                <TableCell>{row.guruName}</TableCell>
                <TableCell>{row.pending}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
