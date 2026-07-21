export interface StudentBatchMapping {
  id: string;
  studentId: string;
  batchId: string;
  schoolId: string;
  assignedDate: string;
  active: boolean;
}

export interface GuruSchoolMapping {
  id: string;
  guruId: string;
  schoolId: string;
  assignedDate: string;
  active: boolean;
}
