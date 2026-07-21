import type { UserRole } from "./common";

export interface AuditRecord {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  entityType: string;
  entityId: string;
  description: string;
  timestamp: string;
}
