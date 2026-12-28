import { sql } from "drizzle-orm";
import { check, index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { idColumn, softDeleteColumn, timestampColumns } from "./_helpers";
import { batches } from "./batches";
import { contentStatuses } from "./content_statuses";
import { users } from "./users";

/**
 * A text/book taught within a Batch. `school_id` is intentionally NOT stored
 * here (normalized away — derive via batch_id -> batches.school_id). See
 * docs/database-design.md §12 for the query-performance trade-off this implies.
 *
 * `status_code` references the shared `content_statuses` lookup (promoted
 * from a per-table CHECK enum on architectural review — see content_statuses.ts).
 */
export const courses = sqliteTable(
  "courses",
  {
    id: idColumn(),
    batchId: text("batch_id")
      .notNull()
      .references(() => batches.id, { onDelete: "restrict" }),
    title: text("title").notNull(),
    textOrBookName: text("text_or_book_name").notNull(),
    description: text("description").notNull().default(""),
    displayOrder: integer("display_order").notNull(),
    coverImageUrl: text("cover_image_url"),
    statusCode: text("status_code")
      .notNull()
      .default("DRAFT")
      .references(() => contentStatuses.code, { onDelete: "restrict" }),
    ...timestampColumns(),
    createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
    modifiedBy: text("modified_by").references(() => users.id, { onDelete: "set null" }),
    ...softDeleteColumn(),
  },
  (table) => [
    index("courses_batch_id_idx").on(table.batchId),
    index("courses_status_code_idx").on(table.statusCode),
    index("courses_batch_id_display_order_idx").on(table.batchId, table.displayOrder),
    check("courses_display_order_check", sql`${table.displayOrder} > 0`),
  ]
);

export type Course = typeof courses.$inferSelect;
export type NewCourse = typeof courses.$inferInsert;
