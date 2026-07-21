import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import type { AuditRecord, UserRole } from "@/types";

export interface SchoolCompletionRow {
  schoolId: string;
  schoolName: string;
  studentCount: number;
  averageCompletion: number;
}

export function useCompletionBySchool() {
  return useQuery({
    queryKey: ["reports", "completion-by-school"],
    queryFn: () => apiRequest<SchoolCompletionRow[]>("/api/reports/completion-by-school"),
  });
}

export interface BatchCompletionRow {
  batchId: string;
  batchName: string;
  studentCount: number;
  averageCompletion: number;
}

export function useCompletionByBatch(schoolId?: string) {
  return useQuery({
    queryKey: ["reports", "completion-by-batch", schoolId ?? "all"],
    queryFn: () => apiRequest<BatchCompletionRow[]>("/api/reports/completion-by-batch", { params: { schoolId } }),
  });
}

export interface CourseCompletionRow {
  courseId: string;
  courseTitle: string;
  studentCount: number;
  averageCompletion: number;
}

export function useCompletionByCourse(batchId?: string) {
  return useQuery({
    queryKey: ["reports", "completion-by-course", batchId ?? "all"],
    queryFn: () => apiRequest<CourseCompletionRow[]>("/api/reports/completion-by-course", { params: { batchId } }),
  });
}

export interface ClassCompletionRow {
  classId: string;
  classTitle: string;
  classNumber: number;
  completed: number;
  totalStudents: number;
  percentage: number;
}

export function useClassWiseCompletion(courseId?: string) {
  return useQuery({
    queryKey: ["reports", "class-wise-completion", courseId ?? ""],
    queryFn: () => apiRequest<ClassCompletionRow[]>("/api/reports/class-wise-completion", { params: { courseId } }),
    enabled: !!courseId,
  });
}

export interface WatchedVsAttended {
  watched: number;
  attendedInPerson: number;
  notStarted: number;
}

export function useWatchedVsAttended() {
  return useQuery({
    queryKey: ["reports", "watched-vs-attended"],
    queryFn: () => apiRequest<WatchedVsAttended>("/api/reports/watched-vs-attended"),
  });
}

export interface PendingStudentRow {
  studentId: string;
  studentName: string;
  batchName: string;
  percentage: number;
  pending: number;
}

export function usePendingStudents() {
  return useQuery({
    queryKey: ["reports", "pending-students"],
    queryFn: () => apiRequest<PendingStudentRow[]>("/api/reports/pending-students"),
  });
}

export interface QnaStatusSummary {
  open: number;
  answered: number;
  closed: number;
  classSpecific: number;
  general: number;
  publicCount: number;
  privateCount: number;
}

export function useQnaStatusSummary() {
  return useQuery({
    queryKey: ["reports", "qna-status-summary"],
    queryFn: () => apiRequest<QnaStatusSummary>("/api/reports/qna-status-summary"),
  });
}

export interface PendingGuruResponseRow {
  schoolId: string;
  schoolName: string;
  guruName: string;
  pending: number;
}

export function usePendingGuruResponses() {
  return useQuery({
    queryKey: ["reports", "pending-guru-responses"],
    queryFn: () => apiRequest<PendingGuruResponseRow[]>("/api/reports/pending-guru-responses"),
  });
}

export function useAuditRecords(params?: { entityType?: string; actorRole?: UserRole }) {
  return useQuery({
    queryKey: ["audit", params ?? {}],
    queryFn: () => apiRequest<AuditRecord[]>("/api/audit", { params }),
  });
}
