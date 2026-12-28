import { sql } from "drizzle-orm";
import { check, index, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import { idColumn, softDeleteColumn, timestampColumns } from "./_helpers";
import { classes } from "./classes";
import { courses } from "./courses";
import { schools } from "./schools";
import { users } from "./users";

/**
 * A question asked by a Student — either general or tied to a specific
 * class/course. `school_id` is intentionally KEPT (not normalized away):
 * unlike courses/progress, it is NOT reliably re-derivable after the fact,
 * since a student's batch (and school) can change over time and the school
 * a question was asked "in the context of" must remain a historical fact.
 * See docs/database-design.md §7.12.
 *
 * `type`, `visibility`, and `status` remain CHECK-constrained TEXT enums
 * rather than lookup tables on architectural review — see
 * docs/database-design.md §6 "Table Classification" for the per-field
 * rationale (each is tightly coupled to hardcoded application behavior,
 * not independently admin-extensible).
 *
 * Retained as strict 1:1 with `answers` for MVP (not a threaded reply
 * model) — see docs/database-design.md §7.13 for the rationale and §12
 * for the `question_replies` model documented as a future recommendation.
 */
export const questions = sqliteTable(
  "questions",
  {
    id: idColumn(),
    studentId: text("student_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    classId: text("class_id").references(() => classes.id, { onDelete: "set null" }),
    courseId: text("course_id").references(() => courses.id, { onDelete: "set null" }),
    schoolId: text("school_id")
      .notNull()
      .references(() => schools.id, { onDelete: "restrict" }),
    type: text("type").notNull(),
    visibility: text("visibility").notNull().default("PRIVATE"),
    status: text("status").notNull().default("OPEN"),
    questionText: text("question_text").notNull(),
    // Domain-meaningful name for "created" — plays the created_at role.
    askedAt: timestampColumns().createdAt,
    modifiedAt: timestampColumns().modifiedAt,
    ...softDeleteColumn(),
  },
  (table) => [
    index("questions_student_id_idx").on(table.studentId),
    index("questions_class_id_idx").on(table.classId),
    index("questions_course_id_idx").on(table.courseId),
    index("questions_school_id_status_idx").on(table.schoolId, table.status),
    index("questions_visibility_idx").on(table.visibility),
    check("questions_type_check", sql`${table.type} IN ('CLASS_SPECIFIC', 'GENERAL')`),
    check("questions_visibility_check", sql`${table.visibility} IN ('PRIVATE', 'PUBLIC')`),
    check("questions_status_check", sql`${table.status} IN ('OPEN', 'ANSWERED', 'CLOSED')`),
    check(
      "questions_text_length_check",
      sql`length(${table.questionText}) BETWEEN 10 AND 1000`
    ),
  ]
);

/** The single answer to a Question, written by a Guru. Strict 1:1 via UNIQUE(question_id). */
export const answers = sqliteTable(
  "answers",
  {
    id: idColumn(),
    questionId: text("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    guruId: text("guru_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    answerText: text("answer_text").notNull(),
    // Domain-meaningful name for "created" — plays the created_at role.
    answeredAt: timestampColumns().createdAt,
    modifiedAt: timestampColumns().modifiedAt,
  },
  (table) => [
    uniqueIndex("answers_question_id_unique").on(table.questionId),
    index("answers_guru_id_idx").on(table.guruId),
    check("answers_text_length_check", sql`length(${table.answerText}) BETWEEN 5 AND 2000`),
  ]
);

export type Question = typeof questions.$inferSelect;
export type NewQuestion = typeof questions.$inferInsert;
export type Answer = typeof answers.$inferSelect;
export type NewAnswer = typeof answers.$inferInsert;
