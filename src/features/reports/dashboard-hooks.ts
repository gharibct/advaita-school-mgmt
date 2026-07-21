import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import type { AuditRecord, Batch, Class, School } from "@/types";
import type { CourseProgressSummary } from "@/features/progress/hooks";

export interface StudentDashboard {
  school: School | null;
  batch: Batch | null;
  overallPercentage: number;
  totalClasses: number;
  completedClasses: number;
  continueLearning: { class: Class; courseTitle: string } | null;
  liveClassToday: { courseTitle: string; time: string } | null;
  courseCards: CourseProgressSummary[];
  pendingClasses: { class: Class; courseTitle: string }[];
  recentClasses: { class: Class; courseTitle: string }[];
  publicQuestions: { id: string; questionText: string; askedAt: string; hasAnswer: boolean }[];
}

export function useStudentDashboard() {
  return useQuery({
    queryKey: ["dashboard", "student"],
    queryFn: () => apiRequest<StudentDashboard>("/api/dashboard/student"),
  });
}

export interface GuruDashboard {
  school: School | null;
  totalBatches: number;
  totalStudents: number;
  totalCourses: number;
  averageCompletion: number;
  attendanceSummary: { watched: number; attendedInPerson: number; totalClasses: number };
  pendingQuestions: number;
  recentlyAnswered: { answer: { answerText: string; answeredAt: string }; question?: { questionText: string } }[];
  studentsRequiringAttention: { id: string; fullName: string; percentage: number }[];
}

export function useGuruDashboard() {
  return useQuery({
    queryKey: ["dashboard", "guru"],
    queryFn: () => apiRequest<GuruDashboard>("/api/dashboard/guru"),
  });
}

export interface AdminDashboard {
  totalSchools: number;
  totalBatches: number;
  totalCourses: number;
  totalClasses: number;
  totalStudents: number;
  totalGurus: number;
  activeStudents: number;
  averageCompletion: number;
  pendingQuestions: number;
  recentActivity: AuditRecord[];
}

export function useAdminDashboard() {
  return useQuery({
    queryKey: ["dashboard", "admin"],
    queryFn: () => apiRequest<AdminDashboard>("/api/dashboard/admin"),
  });
}
