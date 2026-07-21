import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import type {
  Batch,
  Class,
  ClassProgressStatus,
  Course,
  CourseCompletionStatus,
  PublicUser,
  School,
} from "@/types";
import type { CompletionCounts } from "@/lib/progress-utils";

export interface CourseProgressSummary extends CompletionCounts {
  course: Course;
  completionStatus: CourseCompletionStatus;
  classes?: { class: Class; status: ClassProgressStatus }[];
}

export interface StudentProgressDetail {
  student: PublicUser;
  batch: Batch | null;
  school: School | null;
  overallPercentage: number;
  totalClasses: number;
  completedClasses: number;
  courseSummaries: CourseProgressSummary[];
}

export interface GuruStudentProgressRow {
  student: PublicUser;
  batchId: string;
  batchName: string;
  totalClasses: number;
  watched: number;
  attendedInPerson: number;
  pending: number;
  percentage: number;
  completionStatus: CourseCompletionStatus;
  lastActivityDate: string | null;
}

export function useStudentProgress(studentId: string | undefined) {
  return useQuery({
    queryKey: ["progress", "student", studentId],
    queryFn: () => apiRequest<StudentProgressDetail>(`/api/progress/student/${studentId}`),
    enabled: !!studentId,
  });
}

export function useMarkClassProgress() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { classId: string; status: ClassProgressStatus }) =>
      apiRequest("/api/progress", { method: "POST", body: input }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["progress"] });
      queryClient.invalidateQueries({ queryKey: ["classes"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useGuruStudentProgress(params?: {
  schoolId?: string;
  batchId?: string;
  courseId?: string;
  completionStatus?: CourseCompletionStatus;
}) {
  return useQuery({
    queryKey: ["progress", "guru-students", params ?? {}],
    queryFn: () => apiRequest<GuruStudentProgressRow[]>("/api/progress/guru-students", { params }),
  });
}
