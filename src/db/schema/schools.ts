import { sql } from "drizzle-orm";
import { check, index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import { idColumn, softDeleteColumn, timestampColumns } from "./_helpers";
import { users } from "./users";

/** Top of the content hierarchy: School → Batch → Course → Class. */
export const schools = sqliteTable(
  "schools",
  {
    id: idColumn(),
    name: text("name").notNull(),
    shortName: text("short_name").notNull(),
    description: text("description").notNull().default(""),
    location: text("location").notNull().default(""),
    contactEmail: text("contact_email").notNull().default(""),
    contactPhone: text("contact_phone").notNull().default(""),
    isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
    ...timestampColumns(),
    createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
    modifiedBy: text("modified_by").references(() => users.id, { onDelete: "set null" }),
    ...softDeleteColumn(),
  },
  (table) => [
    // Recommended addition beyond the prototype's enforced rules — see docs/database-design.md §12.
    uniqueIndex("schools_short_name_unique").on(table.shortName),
    index("schools_is_active_idx").on(table.isActive),
    check("schools_short_name_length_check", sql`length(${table.shortName}) <= 20`),
  ]
);

export type School = typeof schools.$inferSelect;
export type NewSchool = typeof schools.$inferInsert;
