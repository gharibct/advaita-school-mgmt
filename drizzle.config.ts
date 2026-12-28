import { defineConfig } from "drizzle-kit";

/**
 * Drizzle Kit config — schema definition only. No migrations have been
 * generated yet (`drizzle-kit generate` has not been run); this file exists
 * so the schema in src/db/schema/ can be validated/introspected once the
 * design is approved.
 */
export default defineConfig({
  dialect: "turso",
  schema: "./src/db/schema/index.ts",
  out: "./drizzle",
  dbCredentials: {
    url: process.env.TURSO_DATABASE_URL ?? "file:./local.db",
    authToken: process.env.TURSO_AUTH_TOKEN,
  },
});
