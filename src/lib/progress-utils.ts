import type { ClassProgressStatus, CourseCompletionStatus, StudentClassProgress } from "@/types";

export interface CompletionCounts {
  total: number;
  watched: number;
  attendedInPerson: number;
  notStarted: number;
  completed: number;
  percentage: number;
}

export function summarizeProgress(
  classIds: string[],
  progressRecords: StudentClassProgress[]
): CompletionCounts {
  const total = classIds.length;
  const relevant = progressRecords.filter((p) => classIds.includes(p.classId));
  const watched = relevant.filter((p) => p.status === "WATCHED").length;
  const attendedInPerson = relevant.filter((p) => p.status === "ATTENDED_IN_PERSON").length;
  const completed = watched + attendedInPerson;
  const notStarted = total - completed;
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
  return { total, watched, attendedInPerson, notStarted, completed, percentage };
}

export function courseCompletionStatus(percentage: number): CourseCompletionStatus {
  if (percentage <= 0) return "NOT_STARTED";
  if (percentage >= 100) return "COMPLETED";
  return "IN_PROGRESS";
}

export function statusForClass(
  classId: string,
  progressRecords: StudentClassProgress[]
): ClassProgressStatus {
  const record = progressRecords.find((p) => p.classId === classId);
  return record?.status ?? "NOT_STARTED";
}
