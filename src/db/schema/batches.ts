import { sql } from "drizzle-orm";
import { check, index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import { idColumn, softDeleteColumn, timestampColumns } from "./_helpers";
import { schools } from "./schools";
import { users } from "./users";

/** A cohort of students within a School, over a fixed duration. */
export const batches = sqliteTable(
  "batches",
  {
    id: idColumn(),
    schoolId: text("school_id")
      .notNull()
      .references(() => schools.id, { onDelete: "restrict" }),
    name: text("name").notNull(),
    startDate: text("start_date").notNull(),
    durationYears: integer("duration_years").notNull(),
    description: text("description").notNull().default(""),
    isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
    ...timestampColumns(),
    createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
    modifiedBy: text("modified_by").references(() => users.id, { onDelete: "set null" }),
    ...softDeleteColumn(),
  },
  (table) => [
    uniqueIndex("batches_school_id_name_unique").on(table.schoolId, table.name),
    index("batches_school_id_idx").on(table.schoolId),
    index("batches_is_active_idx").on(table.isActive),
    check("batches_duration_years_check", sql`${table.durationYears} BETWEEN 1 AND 4`),
  ]
);

export type Batch = typeof batches.$inferSelect;
export type NewBatch = typeof batches.$inferInsert;
