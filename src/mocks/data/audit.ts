import type { AuditRecord } from "@/types";
import { batches } from "./batches";
import { courses } from "./courses";
import { schools } from "./schools";
import { demoAdmin } from "./users";
import { addDays } from "./seed";

const baseDate = new Date(2024, 2, 1);

function record(i: number, action: string, entityType: string, entityId: string, description: string): AuditRecord {
  return {
    id: `audit-${i}`,
    actorId: demoAdmin.id,
    actorName: demoAdmin.fullName,
    actorRole: "ADMIN",
    action,
    entityType,
    entityId,
    description,
    timestamp: addDays(baseDate, i).toISOString(),
  };
}

export const auditRecords: AuditRecord[] = [
  ...schools.slice(0, 3).map((s, i) => record(i + 1, "CREATE_SCHOOL", "School", s.id, `Created school "${s.name}".`)),
  ...batches.slice(0, 4).map((b, i) => record(i + 10, "CREATE_BATCH", "Batch", b.id, `Created batch "${b.name}".`)),
  ...courses.slice(0, 5).map((c, i) => record(i + 20, "CREATE_COURSE", "Course", c.id, `Created course "${c.title}".`)),
  record(30, "CREATE_STUDENT", "Student", "user-student-demo", 'Created student "Ravi Krishnan" and mapped to batch.'),
  record(31, "CREATE_GURU", "Guru", "user-guru-demo", 'Created Guru "Guru Chandrasekaran" and assigned to Ananta Vedanta School.'),
  record(32, "PUBLISH_COURSE", "Course", courses[0]?.id ?? "course-1", `Published course "${courses[0]?.title ?? ""}".`),
  record(33, "MODERATE_QUESTION", "Question", "question-3", "Marked a question as Public after review."),
  record(34, "DEACTIVATE_BATCH", "Batch", batches[batches.length - 1]?.id ?? "batch-1", "Deactivated a completed batch."),
];
