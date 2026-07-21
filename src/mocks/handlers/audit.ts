import { http } from "msw";
import { db } from "@/mocks/data";
import { guarded, ok, requireRole, withDelay } from "./utils";

export const auditHandlers = [
  http.get("/api/audit", async ({ request }) =>
    guarded(async () => {
      requireRole(request, ["ADMIN"]);
      await withDelay();
      const url = new URL(request.url);
      const entityType = url.searchParams.get("entityType");
      const actorRole = url.searchParams.get("actorRole");
      let result = [...db.auditRecords];
      if (entityType) result = result.filter((r) => r.entityType === entityType);
      if (actorRole) result = result.filter((r) => r.actorRole === actorRole);
      result.sort((a, b) => (a.timestamp < b.timestamp ? 1 : -1));
      return ok(result);
    })
  ),
];
