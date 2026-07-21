import type { GuruSchoolMapping, StudentBatchMapping } from "@/types";
import { batches } from "./batches";
import { schools } from "./schools";
import { gurus, inactiveGuru, studentBatchAssignment, students } from "./users";

export const studentBatchMappings: StudentBatchMapping[] = students.map((student, i) => {
  const batchId = studentBatchAssignment.get(student.id)!;
  const batch = batches.find((b) => b.id === batchId)!;
  return {
    id: `sbm-${i + 1}`,
    studentId: student.id,
    batchId: batch.id,
    schoolId: batch.schoolId,
    assignedDate: batch.startDate,
    active: true,
  };
});

export const guruSchoolMappings: GuruSchoolMapping[] = [
  ...schools.map((school, i) => ({
    id: `gsm-${i + 1}`,
    guruId: gurus[i].id,
    schoolId: school.id,
    assignedDate: school.createdAt,
    active: true,
  })),
  {
    id: `gsm-reserve-1`,
    guruId: inactiveGuru.id,
    schoolId: schools[0].id,
    assignedDate: "2021-01-01",
    active: false,
  },
];
