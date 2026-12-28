import { db } from "./client";
import { contentStatuses, roles, users } from "./schema";

/**
 * Minimum seed data to start the application — nothing transactional.
 * Not wired into app startup; run manually once, against a fresh database,
 * after migrations have been applied (migrations are a later, separate step).
 */
async function seed() {
  await db
    .insert(roles)
    .values([
      { code: "ADMIN", name: "Administrator", description: "Full system access across all schools." },
      { code: "GURU", name: "Guru", description: "Manages Q&A and views progress for one school." },
      { code: "STUDENT", name: "Student", description: "Watches classes and tracks personal progress." },
    ])
    .onConflictDoNothing();

  await db
    .insert(contentStatuses)
    .values([
      { code: "DRAFT", name: "Draft", description: "Not yet visible to Students." },
      { code: "PUBLISHED", name: "Published", description: "Visible to Students." },
      { code: "ARCHIVED", name: "Archived", description: "Retired; hidden from Students." },
    ])
    .onConflictDoNothing();

  // Bootstrap admin account so the very first login into a fresh production
  // database is possible. Password must be rotated immediately after first
  // login — real hashing/auth flow is out of scope for this design pass.
  await db
    .insert(users)
    .values({
      roleCode: "ADMIN",
      fullName: "System Administrator",
      email: "admin@vedantalearning.example",
      mobileNumber: "+910000000000",
      passwordHash: "REPLACE_WITH_REAL_HASH_BEFORE_FIRST_LOGIN",
      isActive: true,
    })
    .onConflictDoNothing();
}

seed()
  .then(() => {
    console.log("Seed complete.");
    process.exit(0);
  })
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
