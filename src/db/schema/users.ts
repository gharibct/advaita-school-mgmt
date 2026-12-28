import { sql } from "drizzle-orm";
import {
  check,
  index,
  sqliteTable,
  text,
  uniqueIndex,
  type AnySQLiteColumn,
  integer,
} from "drizzle-orm/sqlite-core";
import { idColumn, softDeleteColumn, timestampColumns } from "./_helpers";
import { roles } from "./roles";

/**
 * All human actors (Admin, Guru, Student), discriminated by role_code.
 * Contains identity/profile fields only — no session/token/auth data
 * (explicitly out of scope for this design pass).
 */
export const users = sqliteTable(
  "users",
  {
    id: idColumn(),
    roleCode: text("role_code")
      .notNull()
      .references(() => roles.code, { onDelete: "restrict" }),
    fullName: text("full_name").notNull(),
    email: text("email").notNull(),
    mobileNumber: text("mobile_number").notNull(),
    // Placeholder domain column only — hashing algorithm/auth flow is out of scope.
    passwordHash: text("password_hash").notNull(),
    isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
    profileImageUrl: text("profile_image_url"),
    dateOfBirth: text("date_of_birth"),
    // See docs/database-design.md §12 — currently client-only (localStorage) in the prototype.
    fontSizePreference: text("font_size_preference"),
    ...timestampColumns(),
    createdBy: text("created_by").references((): AnySQLiteColumn => users.id, { onDelete: "set null" }),
    modifiedBy: text("modified_by").references((): AnySQLiteColumn => users.id, { onDelete: "set null" }),
    ...softDeleteColumn(),
  },
  (table) => [
    uniqueIndex("users_email_unique").on(table.email),
    uniqueIndex("users_mobile_number_unique").on(table.mobileNumber),
    index("users_role_code_idx").on(table.roleCode),
    index("users_is_active_idx").on(table.isActive),
    check("users_email_format_check", sql`${table.email} LIKE '%@%'`),
    check(
      "users_date_of_birth_check",
      sql`${table.dateOfBirth} IS NULL OR ${table.dateOfBirth} <= current_timestamp`
    ),
    check(
      "users_font_size_preference_check",
      sql`${table.fontSizePreference} IS NULL OR ${table.fontSizePreference} IN ('STANDARD', 'LARGE')`
    ),
  ]
);

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
