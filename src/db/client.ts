import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

/**
 * Turso (libSQL) connection + typed Drizzle client.
 * Intentionally contains no business logic or queries — schema wiring only.
 * Requires TURSO_DATABASE_URL and TURSO_AUTH_TOKEN to be set in the
 * environment once this design is approved for implementation.
 */
const client = createClient({
  url: process.env.TURSO_DATABASE_URL ?? "file:./local.db",
  authToken: process.env.TURSO_AUTH_TOKEN,
});

export const db = drizzle(client, { schema });
