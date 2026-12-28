import { sql } from "drizzle-orm";
import { text } from "drizzle-orm/sqlite-core";

/**
 * Standard primary key column, generated application-side as a UUID.
 *
 * Recommendation (see docs/database-design.md §12, review comment 9): adopt
 * UUID v7 (time-ordered) instead of v4 (fully random) for better B-tree
 * insert locality on high-write tables, via a small dependency-free
 * generator or the `uuidv7` package. Not switched here yet — this sandbox
 * has no package-registry access to add/verify a new dependency, and v4 is
 * functionally correct for MVP correctness (this is a performance
 * optimization, not a correctness fix). Swap the implementation below when
 * ready; no column type or FK changes are required either way, since both
 * versions serialize as a 36-character UUID string.
 */
export function idColumn() {
  return text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID());
}

/**
 * created_at / modified_at pair applied to every mutable table.
 * Renamed from the earlier created_at/updated_at pairing for a consistent
 * created_by+created_at / modified_by+modified_at convention throughout
 * (see docs/database-design.md §4 "Naming Standards").
 */
export function timestampColumns() {
  return {
    createdAt: text("created_at").notNull().default(sql`(current_timestamp)`),
    modifiedAt: text("modified_at").notNull().default(sql`(current_timestamp)`),
  };
}

/** Soft-delete marker, nullable. Omitted on append-only / history / log tables. */
export function softDeleteColumn() {
  return { deletedAt: text("deleted_at") };
}
