import { sql } from "drizzle-orm";
import { index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import { idColumn, timestampColumns } from "./_helpers";
import { batches } from "./batches";
import { schools } from "./schools";
import { users } from "./users";

/**
 * History-tracked Student <-> Batch assignment. A new row is inserted on
 * reassignment; exactly one row per student has is_active = true.
 * `school_id` is intentionally NOT stored here (normalized away — derive via
 * batch_id -> batches.school_id). See docs/database-design.md §12.
 *
 * `modified_at` was added on architectural review: although new rows are
 * inserted on reassignment, the *existing* active row IS mutated in place
 * (is_active flipped to false) when superseded, so this is not a purely
 * immutable log — it needs a modification timestamp like any other table.
 */
export const studentBatchMappings = sqliteTable(
  "student_batch_mappings",
  {
    id: idColumn(),
    studentId: text("student_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    batchId: text("batch_id")
      .notNull()
      .references(() => batches.id, { onDelete: "restrict" }),
    assignedDate: text("assigned_date").notNull(),
    isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
    ...timestampColumns(),
  },
  (table) => [
    // Enforces "exactly one active batch per student".
    uniqueIndex("student_batch_mappings_student_active_unique")
      .on(table.studentId)
      .where(sql`${table.isActive} = 1`),
    index("student_batch_mappings_batch_id_idx").on(table.batchId),
    index("student_batch_mappings_batch_id_active_idx").on(table.batchId, table.isActive),
  ]
);

/**
 * History-tracked Guru <-> School assignment. Same pattern as above.
 * NOTE: the prototype's "only one active Guru per school" rule is an
 * application-level MVP constraint, not enforced here — see
 * docs/database-design.md §12 (open question).
 */
export const guruSchoolMappings = sqliteTable(
  "guru_school_mappings",
  {
    id: idColumn(),
    guruId: text("guru_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    schoolId: text("school_id")
      .notNull()
      .references(() => schools.id, { onDelete: "restrict" }),
    assignedDate: text("assigned_date").notNull(),
    isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
    ...timestampColumns(),
  },
  (table) => [
    // Enforces "exactly one active school per Guru".
    uniqueIndex("guru_school_mappings_guru_active_unique")
      .on(table.guruId)
      .where(sql`${table.isActive} = 1`),
    index("guru_school_mappings_school_id_idx").on(table.schoolId),
    index("guru_school_mappings_school_id_active_idx").on(table.schoolId, table.isActive),
  ]
);

export type StudentBatchMapping = typeof studentBatchMappings.$inferSelect;
export type NewStudentBatchMapping = typeof studentBatchMappings.$inferInsert;
export type GuruSchoolMapping = typeof guruSchoolMappings.$inferSelect;
export type NewGuruSchoolMapping = typeof guruSchoolMappings.$inferInsert;
