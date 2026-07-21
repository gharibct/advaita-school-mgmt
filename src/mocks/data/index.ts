import { auditRecords } from "./audit";
import { batches } from "./batches";
import { classes } from "./classes";
import { courses } from "./courses";
import { guruSchoolMappings, studentBatchMappings } from "./mappings";
import { studentClassProgress } from "./progress";
import { answers, questions } from "./questions";
import { schools } from "./schools";
import { users } from "./users";
import { videos } from "./videos";

export const db = {
  users,
  schools,
  batches,
  courses,
  classes,
  videos,
  studentBatchMappings,
  guruSchoolMappings,
  studentClassProgress,
  questions,
  answers,
  auditRecords,
};

export type MockDb = typeof db;

export {
  auditRecords,
  batches,
  classes,
  courses,
  guruSchoolMappings,
  studentBatchMappings,
  studentClassProgress,
  answers,
  questions,
  schools,
  users,
  videos,
};
export { demoAdmin, demoGuru, demoStudent } from "./users";
