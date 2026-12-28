import { sql } from "drizzle-orm";
import { sqliteTable, text } from "drizzle-orm/sqlite-core";

/**
 * Lookup table for user roles. A real table (not a hardcoded enum) so roles
 * can be renamed/described without a schema migration. `code` is the one
 * documented exception to the UUID primary-key rule — it's a small, stable,
 * human-referenced business key (see docs/database-design.md §4).
 */
export const roles = sqliteTable("roles", {
  code: text("code").primaryKey(), // 'ADMIN' | 'GURU' | 'STUDENT'
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  createdAt: text("created_at").notNull().default(sql`(current_timestamp)`),
});

export type Role = typeof roles.$inferSelect;
export type NewRole = typeof roles.$inferInsert;
