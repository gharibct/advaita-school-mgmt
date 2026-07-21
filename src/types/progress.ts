import type { ClassProgressStatus } from "./common";

export interface StudentClassProgress {
  id: string;
  studentId: string;
  classId: string;
  courseId: string;
  status: ClassProgressStatus;
  updatedAt: string;
}
