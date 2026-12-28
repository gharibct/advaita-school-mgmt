import { sql } from "drizzle-orm";
import { index, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { idColumn } from "./_helpers";
import { users } from "./users";

/**
 * System-wide, append-only audit log. Never updated or deleted.
 * `actor_name` / `actor_role` are deliberate SNAPSHOTS, not derived from
 * `actor_id` — the log must stay accurate even if the user is later renamed,
 * role-changed, or deleted (hence actor_id is nullable with ON DELETE SET
 * NULL). `entity_type` / `entity_id` are a polymorphic reference by design
 * (no single FK is possible since entity_type varies).
 *
 * `ip_address` / `device` / `browser` / `request_id` added on architectural
 * review as standard enterprise audit-log context. All nullable — they are
 * populated from request context by the (future) API layer, not derived
 * from any other table, so they add no relational complexity here.
 */
export const auditRecords = sqliteTable(
  "audit_records",
  {
    id: idColumn(),
    actorId: text("actor_id").references(() => users.id, { onDelete: "set null" }),
    actorName: text("actor_name").notNull(),
    actorRole: text("actor_role").notNull(),
    action: text("action").notNull(),
    entityType: text("entity_type").notNull(),
    entityId: text("entity_id").notNull(),
    description: text("description").notNull(),
    ipAddress: text("ip_address"),
    device: text("device"),
    browser: text("browser"),
    requestId: text("request_id"),
    createdAt: text("created_at").notNull().default(sql`(current_timestamp)`),
  },
  (table) => [
    index("audit_records_entity_type_idx").on(table.entityType),
    index("audit_records_actor_role_idx").on(table.actorRole),
    index("audit_records_created_at_idx").on(table.createdAt),
    index("audit_records_entity_type_entity_id_idx").on(table.entityType, table.entityId),
    index("audit_records_request_id_idx").on(table.requestId),
  ]
);

export type AuditRecord = typeof auditRecords.$inferSelect;
export type NewAuditRecord = typeof auditRecords.$inferInsert;
