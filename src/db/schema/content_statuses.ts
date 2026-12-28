import { sql } from "drizzle-orm";
import { sqliteTable, text } from "drizzle-orm/sqlite-core";

/**
 * Lookup table for the publish-lifecycle status shared by `courses` and
 * `classes` (DRAFT / PUBLISHED / ARCHIVED). Promoted from a per-table
 * CHECK-constrained TEXT enum to a real lookup table on architectural
 * review (see docs/database-design.md §6 "Table Classification" for the
 * full per-field rationale): this value set is reused identically across
 * two tables, so centralizing it removes duplicated CHECK definitions and
 * gives a single place to attach future metadata (e.g. a "visible to
 * students" flag) without touching either `courses` or `classes`.
 *
 * `code` uses the same short stable business-key pattern as `roles.code`
 * (see docs/database-design.md §4 "Naming Standards" for the documented
 * UUID-PK exception).
 */
export const contentStatuses = sqliteTable("content_statuses", {
  code: text("code").primaryKey(), // 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  createdAt: text("created_at").notNull().default(sql`(current_timestamp)`),
});

export type ContentStatus = typeof contentStatuses.$inferSelect;
export type NewContentStatus = typeof contentStatuses.$inferInsert;
