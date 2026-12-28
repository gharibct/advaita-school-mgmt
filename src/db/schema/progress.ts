import { sql } from "drizzle-orm";
import { check, index, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import { timestampColumns, idColumn } from "./_helpers";
import { classes } from "./classes";
import { users } from "./users";

/**
 * Associative entity for the Student <-> Class many-to-many relationship,
 * carrying a `status` attribute. One row per (student, class) pair.
 * `course_id` is intentionally NOT stored here (normalized away — derive via
 * class_id -> classes.course_id). See docs/database-design.md §12.
 *
 * `completed_on` added on architectural review: distinct from `modified_at`
 * (which updates on every touch, e.g. a re-open after completion),
 * `completed_on` is set once on first transition into a completed status and
 * left untouched afterward — giving accurate "when did this student actually
 * finish" reporting instead of a value that can drift on revisits. This is
 * additive only (nullable, no new constraints); see docs/database-design.md
 * §12 for the fields considered but deferred (completion_percentage,
 * last_accessed_at, watch_count).
 */
export const studentClassProgress = sqliteTable(
  "student_class_progress",
  {
    id: idColumn(),
    studentId: text("student_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    classId: text("class_id")
      .notNull()
      .references(() => classes.id, { onDelete: "cascade" }),
    status: text("status").notNull().default("NOT_STARTED"),
    completedOn: text("completed_on"),
    ...timestampColumns(),
  },
  (table) => [
    uniqueIndex("student_class_progress_student_class_unique").on(table.studentId, table.classId),
    index("student_class_progress_class_id_idx").on(table.classId),
    index("student_class_progress_status_idx").on(table.status),
    check(
      "student_class_progress_status_check",
      sql`${table.status} IN ('NOT_STARTED', 'WATCHED', 'ATTENDED_IN_PERSON')`
    ),
  ]
);

export type StudentClassProgress = typeof studentClassProgress.$inferSelect;
export type NewStudentClassProgress = typeof studentClassProgress.$inferInsert;
