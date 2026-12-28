# Vedanta Learning — Production Database Design

Status: **Design proposal — not yet implemented.** No migrations have been generated or run. This document and the accompanying Drizzle schema files (`src/db/schema/`) are the deliverable; the existing MSW-mocked prototype is untouched and remains the running app.

Target stack: **Turso (libSQL)** + **Drizzle ORM** (`drizzle-orm/sqlite-core`).

Revision: this version incorporates an architectural review pass (13 review comments) over the original design. See §2 for a scannable summary of every decision, and inline callouts throughout for full rationale.

---

## 1. Design Objectives

- Support every screen, workflow, and business rule in the **approved prototype** — no invented features, no missing coverage.
- Model the core hierarchy `School → Batch → Course → Class` and the three roles (Admin, Guru, Student) that operate over it.
- Be **normalized** (3NF by default; every deliberate denormalization is documented with a reason, not applied by habit).
- Be **enterprise-ready**: consistent naming, complete audit trail, sound constraints, and a clear boundary around what's explicitly out of scope (authentication mechanics, business logic, APIs, UI).
- Stay **simple for the MVP**: every field and table earns its place by mapping to a real, approved requirement. Speculative future-proofing is documented as a recommendation, not built in "just in case."

---

## 2. Architectural Review Response (Summary)

Every review comment was evaluated individually against the objectives above. This table is the scannable index; full reasoning for each is inline in the relevant section.

| # | Review Comment | Decision | Where |
|---|---|---|---|
| 1 | Status → lookup tables | **Partial.** New `content_statuses` lookup table for the status shared by `courses`/`classes`. `questions.type/visibility/status` and `student_class_progress.status` **retained** as CHECK-constrained enums. | §6, §7 |
| 2 | Audit column naming (`created_by`/`created_at` + `modified_by`/`modified_at`) | **Implemented.** Renamed `updated_*` → `modified_*` everywhere; also fixed a gap where mapping tables had no modification timestamp at all. | §3, §9 |
| 3 | `display_order` on Schools/Batches | **Deferred** to a future release. | §12 |
| 4 | Separate `remarks` column | **Rejected** for now. | §12 |
| 5 | `effective_from`/`effective_to` vs `is_active` | **Retained `is_active`** for MVP, documented. | §12 |
| 6 | Student Progress future fields | **Partial.** Added `completed_on` now. Deferred `completion_percentage`, `last_accessed_at`, `watch_count`. | §7, §12 |
| 7 | Threaded Question/Answer model | **Retained** strict 1:1 for MVP, documented. | §7, §12 |
| 8 | Audit table enterprise fields (`ip_address`, `device`, `browser`, `request_id`) | **Implemented.** | §7, §9 |
| 9 | UUID v4 vs v7 | **Recommendation documented**; not switched (would need an unverifiable new dependency in this environment). | §12 |
| 10 | Future master tables (Settings, Generic Lookups, Notification Templates, Attachments) | **Documented as planned**, not implemented. | §12 |
| 11 | Table renames (`video_library`, `student_batch_assignment`, `guru_school_assignment`) | **Rejected.** | §12 |
| 12 | Document restructure | **Implemented** — this document. | Whole document |
| 13 | Authentication-related considerations section | **Implemented** as a documentation-only section; no schema columns added. | §11 |

---

## 3. Design Principles

1. **Normalize by default; denormalize only with a documented reason.** Every column that duplicates data derivable via a join (e.g. a `school_id` also reachable through `batch_id → batches.school_id`) must justify itself in writing (query-pattern necessity, or genuine historical-fact preservation) — see §7 for the specific cases.
2. **A lookup table earns its place by being independently referenced/extended.** A value set becomes a table when (a) it's reused identically across multiple tables, or (b) an operator should reasonably be able to manage its members without a code change. A value set that's tightly coupled to hardcoded application branching stays a CHECK-constrained enum — converting it to a table would be a false promise of extensibility. See §6.
3. **Consistent audit convention:** every mutable table gets `created_at`/`created_by` and `modified_at`/`modified_by` (master/administrative tables only for the `_by` columns — see §9). No table is silently missing a modification timestamp if its rows can be mutated in place.
4. **`is_active` for lifecycle state, not open-ended temporal validity**, unless a real scheduling requirement exists (see §12, review comment 5).
5. **Don't invent features the approved prototype doesn't have.** Reordering UI, threaded conversations, remarks fields, etc. are only added if the approved screens actually need them — otherwise they're documented as future recommendations, not built speculatively.
6. **Every naming and modeling decision stays consistent with the approved prototype's own vocabulary** (its TypeScript type names, its enum values, its screen labels) unless there's a clear, articulable long-term benefit to diverging — see §12, review comment 11.

---

## 4. Naming Standards

- All identifiers `snake_case` (tables, columns, constraints, indexes).
- **Audit columns:** `created_at` + `created_by` / `modified_at` + `modified_by` — a single consistent pairing, not a mix of `created`/`updated` terminology (review comment 2).
- `is_active` (boolean) instead of a string `ACTIVE`/`INACTIVE` enum, applied to `users`, `schools`, `batches`, `videos`.
- `deleted_at` (nullable timestamp) for soft delete, applied to every master/transactional table except pure history/log tables (`student_batch_mappings`, `guru_school_mappings`, `student_class_progress`, `audit_records`, `roles`, `content_statuses`).
- UUID `TEXT` primary keys everywhere, except `roles.code` and `content_statuses.code`, which use a short stable business key — the documented exception, since these are fixed, human-referenced enumerations, not user-generated data. See §12 (review comment 9) for the UUID v4-vs-v7 recommendation.
- Foreign key columns always named `<referenced_singular>_id` (`school_id`, `batch_id`, `student_id`, `guru_id`, etc.) or `<referenced_singular>_code` when referencing a lookup table's business-key PK (`role_code`, `status_code`).
- Domain-specific "created" timestamps keep their meaningful name instead of being forced into `created_at` — e.g. `questions.asked_at`, `answers.answered_at` — but still play the `created_at` role structurally (immutable, set once).

---

## 5. Entity Relationship Diagram (textual)

```
roles (lookup)
  └──1───N── users (role_code)

content_statuses (lookup)
  └──1───N── courses (status_code)
  └──1───N── classes (status_code)

users (self-referencing FK for created_by / modified_by on other tables)

schools
  └──1───N── batches
  └──1───N── guru_school_mappings ──N───1── users (gurus)

batches
  └──1───N── courses
  └──1───N── student_batch_mappings ──N───1── users (students)

courses
  └──1───N── classes
  └──1───N── questions (nullable FK, course-level general question)

videos
  └──1───N── classes (nullable FK "source_video_id" — provenance only)

classes
  └──1───N── student_class_progress ──N───1── users (students)
  └──1───N── questions (nullable FK, class-specific question)

questions
  └──1───1── answers ──N───1── users (gurus)

users (students) ──N───N── batches   [via student_batch_mappings, history-tracked, one active row per student]
users (gurus)    ──N───N── schools   [via guru_school_mappings, history-tracked, one active row per guru]
users (students) ──N───N── classes   [via student_class_progress, associative entity carrying `status` + `completed_on`]

audit_records ──N───1── users (actor_id, nullable — snapshot columns preserve history independent of this FK)
```

### Relationship cardinality summary

| Relationship | Type | Notes |
|---|---|---|
| Role → User | 1 : N | Every user has exactly one role |
| ContentStatus → Course | 1 : N | |
| ContentStatus → Class | 1 : N | |
| School → Batch | 1 : N | |
| School → GuruSchoolMapping → User(Guru) | M : N (history-tracked) | One **active** mapping per Guru enforced; "one active Guru per school" is an app-level MVP rule, not a DB constraint (see §12) |
| Batch → Course | 1 : N | |
| Batch → StudentBatchMapping → User(Student) | M : N (history-tracked) | Exactly one **active** mapping per Student enforced at DB level |
| Course → Class | 1 : N | |
| Video → Class | 1 : N (optional) | `classes.source_video_id` nullable — a class may be authored from scratch or generated from a library video |
| Class → StudentClassProgress → User(Student) | M : N via associative entity | One row per (student, class) pair; carries `status` + `completed_on` |
| Class → Question | 1 : N (optional) | Only for `CLASS_SPECIFIC` questions |
| Course → Question | 1 : N (optional) | Denormalized convenience FK alongside class_id |
| User(Student) → Question | 1 : N | |
| Question → Answer | 1 : 1 | Enforced via `UNIQUE` on `answers.question_id`. Reviewed vs. a threaded model — see §12 (review comment 7) |
| User(Guru) → Answer | 1 : N | |
| User(any) → AuditRecord | 1 : N (optional/nullable) | |

---

## 6. Table Classification

| Category | Tables | Rationale |
|---|---|---|
| **Lookup** | `roles`, `content_statuses` | Tiny, fixed, seedable enumerations referenced by FK. Only tables using a non-UUID business-key PK. |
| **Master / reference** | `schools`, `batches`, `videos` | Long-lived entities managed independently by Admins; other tables hang off these. |
| **Content hierarchy (master, but nested)** | `courses`, `classes` | Structurally master data, but always scoped under a parent (`batches`, `courses` respectively) rather than standalone. |
| **Core identity** | `users` | Referenced by nearly every other table; not a lookup (grows unboundedly, has its own lifecycle). |
| **Associative / history** | `student_batch_mappings`, `guru_school_mappings` | Many-to-many join tables that also retain full historical assignment records (append rows on reassignment, and mutate `is_active` on the row being superseded). |
| **Associative (transactional)** | `student_class_progress` | Many-to-many join table between `users` (students) and `classes`, carrying mutable `status`/`completed_on` attributes — updated in place, not history-tracked. |
| **Transactional** | `questions`, `answers` | User-generated content with an independent lifecycle (asked, answered, closed). |
| **Log (append-only)** | `audit_records` | Insert-only system log, never updated or deleted. |

### Why `content_statuses` is a lookup table but `question.type`/`visibility`/`status` and `student_class_progress.status` are not (review comment 1)

`content_statuses` (`DRAFT`/`PUBLISHED`/`ARCHIVED`) is reused **identically across two tables** (`courses`, `classes`). Centralizing it removes a duplicated CHECK definition and gives one place to attach future metadata (e.g. a "visible to students" flag) without touching either table — a textbook case where a lookup table earns its place per principle 2 (§3).

The Question-domain enums and the progress-status enum were deliberately **kept** as CHECK-constrained `TEXT` columns instead of lookup tables:

- **`questions.type`** (`CLASS_SPECIFIC` / `GENERAL`) — the two values drive materially different form/validation logic in the application (a `CLASS_SPECIFIC` question requires a `class_id`; a `GENERAL` one doesn't). A new "type" would need new application code regardless of whether the value lived in a table or a CHECK constraint, so a lookup table would only add a join for no independent-extensibility benefit.
- **`questions.visibility`** (`PRIVATE` / `PUBLIC`) — binary, and used directly inside authorization checks (a Guru/Admin can only see a `PRIVATE` question if they own the school; the Public Q&A feed filters on this). Not a candidate for admin-managed extensibility.
- **`questions.status`** (`OPEN` / `ANSWERED` / `CLOSED`) — `ANSWERED` is not an independent fact; it's derived from whether an `answers` row exists. A lookup table wouldn't change that coupling.
- **`student_class_progress.status`** (`NOT_STARTED` / `WATCHED` / `ATTENDED_IN_PERSON`) — the completion-percentage calculation (`summarizeProgress` in the prototype) branches on exactly these three literal values. There's no admin UI to add a fourth status, and doing so would require new reporting logic anyway.

In each case, converting to a lookup table would add a join to every read without any corresponding gain in real-world extensibility — the values are effectively part of the application's code, not independently-manageable data. This is the boundary principle 2 (§3) describes.

---

## 7. Table Specifications

Conventions used throughout: `snake_case` identifiers, `TEXT` UUID primary keys (v4 — see §12 review comment 9 for the v7 recommendation) unless noted, `created_at`/`modified_at` as `TEXT` ISO-8601 timestamps, `is_active` as `INTEGER` boolean (0/1) rather than a string enum, `deleted_at` nullable `TEXT` timestamp for soft delete.

### 7.1 `roles` (lookup)

**Purpose:** Fixed, seedable list of user roles. Modeled as a real table (not a hardcoded enum) so operators can rename/describe roles without a schema migration.

| Column | Type | Nullable | Default | Key | Notes |
|---|---|---|---|---|---|
| code | TEXT | No | — | PK | e.g. `ADMIN`, `GURU`, `STUDENT`. Business-key exception to the UUID-PK rule. |
| name | TEXT | No | — | | Display name, e.g. "Administrator" |
| description | TEXT | No | `''` | | |
| created_at | TEXT | No | `CURRENT_TIMESTAMP` | | |

---

### 7.2 `content_statuses` (lookup) — **new in this revision**

**Purpose:** Shared publish-lifecycle status for `courses` and `classes`. See §6 for why this specific enum was promoted to a lookup table while the Question-domain enums were not.

| Column | Type | Nullable | Default | Key | Notes |
|---|---|---|---|---|---|
| code | TEXT | No | — | PK | `DRAFT`, `PUBLISHED`, `ARCHIVED` |
| name | TEXT | No | — | | Display name |
| description | TEXT | No | `''` | | |
| created_at | TEXT | No | `CURRENT_TIMESTAMP` | | |

---

### 7.3 `users`

**Purpose:** All human actors (Admin, Guru, Student) in one table, discriminated by `role_code`. Matches the prototype's single `User` interface. Identity/profile fields only — see §11 for authentication-related considerations, which are explicitly out of scope here.

| Column | Type | Nullable | Default | Key | Notes |
|---|---|---|---|---|---|
| id | TEXT | No | app-generated UUID | PK | |
| role_code | TEXT | No | — | FK → `roles.code` | |
| full_name | TEXT | No | — | | |
| email | TEXT | No | — | **UNIQUE** | |
| mobile_number | TEXT | No | — | **UNIQUE** | See §12 — prototype doesn't explicitly enforce this, but login-by-mobile requires it to be unambiguous |
| password_hash | TEXT | No | — | | Placeholder domain column only — see §11 |
| is_active | INTEGER (bool) | No | `true` | | |
| profile_image_url | TEXT | Yes | `NULL` | | |
| date_of_birth | TEXT | Yes | `NULL` | | |
| font_size_preference | TEXT | Yes | `NULL` | | See §12 — currently client-only (localStorage) in the prototype |
| created_at | TEXT | No | `CURRENT_TIMESTAMP` | | |
| modified_at | TEXT | No | `CURRENT_TIMESTAMP` | | Renamed from `updated_at` (review comment 2) |
| created_by | TEXT | Yes | `NULL` | FK → `users.id` (self, `SET NULL`) | |
| modified_by | TEXT | Yes | `NULL` | FK → `users.id` (self, `SET NULL`) | Renamed from `updated_by` |
| deleted_at | TEXT | Yes | `NULL` | | Soft delete |

**Check constraints:** `email LIKE '%@%'`; `date_of_birth IS NULL OR date_of_birth <= CURRENT_TIMESTAMP`; `font_size_preference IS NULL OR font_size_preference IN ('STANDARD','LARGE')`.

---

### 7.4 `schools`

**Purpose:** Top of the content hierarchy.

| Column | Type | Nullable | Default | Key | Notes |
|---|---|---|---|---|---|
| id | TEXT | No | UUID | PK | |
| name | TEXT | No | — | | |
| short_name | TEXT | No | — | **UNIQUE** (recommended, see §12) | |
| description | TEXT | No | `''` | | See §12 (review comment 4) — no separate `remarks` field |
| location | TEXT | No | `''` | | |
| contact_email | TEXT | No | `''` | | |
| contact_phone | TEXT | No | `''` | | |
| is_active | INTEGER (bool) | No | `true` | | Not effective-dated — see §12 (review comment 5) |
| created_at | TEXT | No | `CURRENT_TIMESTAMP` | | |
| modified_at | TEXT | No | `CURRENT_TIMESTAMP` | | |
| created_by | TEXT | Yes | `NULL` | FK → `users.id` (`SET NULL`) | |
| modified_by | TEXT | Yes | `NULL` | FK → `users.id` (`SET NULL`) | |
| deleted_at | TEXT | Yes | `NULL` | | |

**Check constraints:** `length(short_name) <= 20`.

No `display_order` — see §12 (review comment 3).

---

### 7.5 `batches`

**Purpose:** A cohort of students within a School, over a fixed duration.

| Column | Type | Nullable | Default | Key | Notes |
|---|---|---|---|---|---|
| id | TEXT | No | UUID | PK | |
| school_id | TEXT | No | — | FK → `schools.id` (`RESTRICT`) | |
| name | TEXT | No | — | | |
| start_date | TEXT | No | — | | |
| duration_years | INTEGER | No | — | | |
| description | TEXT | No | `''` | | |
| is_active | INTEGER (bool) | No | `true` | | |
| created_at | TEXT | No | `CURRENT_TIMESTAMP` | | |
| modified_at | TEXT | No | `CURRENT_TIMESTAMP` | | |
| created_by | TEXT | Yes | `NULL` | FK → `users.id` (`SET NULL`) | |
| modified_by | TEXT | Yes | `NULL` | FK → `users.id` (`SET NULL`) | |
| deleted_at | TEXT | Yes | `NULL` | | |

**Unique constraints:** `(school_id, name)`. **Check constraints:** `duration_years BETWEEN 1 AND 4`.

No `display_order` — see §12 (review comment 3).

---

### 7.6 `courses`

**Purpose:** A text/book taught within a Batch. `school_id` is **not** stored here (normalized away — derive via `batch_id → batches.school_id`).

| Column | Type | Nullable | Default | Key | Notes |
|---|---|---|---|---|---|
| id | TEXT | No | UUID | PK | |
| batch_id | TEXT | No | — | FK → `batches.id` (`RESTRICT`) | |
| title | TEXT | No | — | | |
| text_or_book_name | TEXT | No | — | | |
| description | TEXT | No | `''` | | |
| display_order | INTEGER | No | — | | Sibling ordering within a batch |
| cover_image_url | TEXT | Yes | `NULL` | | |
| status_code | TEXT | No | `'DRAFT'` | FK → `content_statuses.code` (`RESTRICT`) | Was a CHECK-constrained TEXT column; promoted to a lookup FK (review comment 1) |
| created_at | TEXT | No | `CURRENT_TIMESTAMP` | | |
| modified_at | TEXT | No | `CURRENT_TIMESTAMP` | | |
| created_by | TEXT | Yes | `NULL` | FK → `users.id` (`SET NULL`) | |
| modified_by | TEXT | Yes | `NULL` | FK → `users.id` (`SET NULL`) | |
| deleted_at | TEXT | Yes | `NULL` | | |

**Check constraints:** `display_order > 0`.

Reordering note: bulk multi-row `display_order` updates during "move up/down"/drag-reorder mean no `UNIQUE(batch_id, display_order)` is proposed (SQLite has no deferred-constraint support); keep the ordering invariant in application code.

---

### 7.7 `classes`

**Purpose:** An individual recorded class/session within a Course.

| Column | Type | Nullable | Default | Key | Notes |
|---|---|---|---|---|---|
| id | TEXT | No | UUID | PK | |
| course_id | TEXT | No | — | FK → `courses.id` (`RESTRICT`) | |
| class_number | INTEGER | No | — | | |
| title | TEXT | No | — | | |
| class_date | TEXT | No | — | | |
| description | TEXT | No | `''` | | |
| youtube_video_id | TEXT | No | — | | Own copy — may diverge from the source video after creation |
| duration_minutes | INTEGER | No | — | | |
| display_order | INTEGER | No | — | | |
| status_code | TEXT | No | `'DRAFT'` | FK → `content_statuses.code` (`RESTRICT`) | Promoted to lookup FK, same as `courses.status_code` |
| source_video_id | TEXT | Yes | `NULL` | FK → `videos.id` (`SET NULL`) | Provenance only |
| created_at | TEXT | No | `CURRENT_TIMESTAMP` | | |
| modified_at | TEXT | No | `CURRENT_TIMESTAMP` | | |
| created_by | TEXT | Yes | `NULL` | FK → `users.id` (`SET NULL`) | |
| modified_by | TEXT | Yes | `NULL` | FK → `users.id` (`SET NULL`) | |
| deleted_at | TEXT | Yes | `NULL` | | |

**Check constraints:** `class_number > 0`, `display_order > 0`, `duration_minutes BETWEEN 5 AND 240`.

---

### 7.8 `videos`

**Purpose:** Reusable library of source YouTube videos that classes can be generated from.

| Column | Type | Nullable | Default | Key | Notes |
|---|---|---|---|---|---|
| id | TEXT | No | UUID | PK | |
| title | TEXT | No | — | | |
| youtube_video_id | TEXT | No | — | **UNIQUE** (recommended, see §12) | |
| thumbnail_url | TEXT | Yes | `NULL` | | |
| duration_minutes | INTEGER | No | — | | |
| original_class_date | TEXT | No | — | | |
| description | TEXT | No | `''` | | |
| usage_count | INTEGER | No | `0` | | Denormalized counter — deliberate, see below |
| is_active | INTEGER (bool) | No | `true` | | |
| created_at | TEXT | No | `CURRENT_TIMESTAMP` | | |
| modified_at | TEXT | No | `CURRENT_TIMESTAMP` | | |
| created_by | TEXT | Yes | `NULL` | FK → `users.id` (`SET NULL`) | |
| modified_by | TEXT | Yes | `NULL` | FK → `users.id` (`SET NULL`) | |
| deleted_at | TEXT | Yes | `NULL` | | |

**Check constraints:** `duration_minutes BETWEEN 5 AND 240`, `usage_count >= 0`.

`usage_count` is intentionally a cached counter (incremented whenever a class is generated from this video) rather than a live `COUNT(*)` — a documented denormalization for read performance on the video-library list, maintained by application code or a DB trigger.

**Table name:** kept as `videos`, not renamed to `video_library` — see §12 (review comment 11).

---

### 7.9 `student_batch_mappings` (history / associative)

**Purpose:** Tracks which Batch a Student belongs to, over time. A new row is inserted on reassignment; exactly one row per student is "current" (`is_active = true`).

| Column | Type | Nullable | Default | Key | Notes |
|---|---|---|---|---|---|
| id | TEXT | No | UUID | PK | |
| student_id | TEXT | No | — | FK → `users.id` (`CASCADE`) | |
| batch_id | TEXT | No | — | FK → `batches.id` (`RESTRICT`) | |
| assigned_date | TEXT | No | — | | |
| is_active | INTEGER (bool) | No | `true` | | |
| created_at | TEXT | No | `CURRENT_TIMESTAMP` | | |
| modified_at | TEXT | No | `CURRENT_TIMESTAMP` | | **Added in this revision** — see below |

**Unique constraints:** Partial unique index on `student_id` `WHERE is_active = 1` — enforces "exactly one active batch per student."

`school_id` is **not** stored here (normalized away, derive via `batch_id → batches.school_id`).

**Gap fixed during this review:** the original design gave this table only `created_at`, treating it as purely append-only. But the *existing* active row **is** mutated in place (`is_active` flipped to `false`) whenever a student is reassigned — so it's not immutable, and needs a `modified_at` like any other mutable table. This was an oversight, not a deliberate omission; fixed here per review comment 2's broader "review the audit convention" prompt.

**Table name:** kept as `student_batch_mappings`, not renamed to `student_batch_assignment` — see §12 (review comment 11).

---

### 7.10 `guru_school_mappings` (history / associative)

**Purpose:** Tracks which School a Guru is assigned to, over time. Same pattern and same `modified_at` fix as §7.9.

| Column | Type | Nullable | Default | Key | Notes |
|---|---|---|---|---|---|
| id | TEXT | No | UUID | PK | |
| guru_id | TEXT | No | — | FK → `users.id` (`CASCADE`) | |
| school_id | TEXT | No | — | FK → `schools.id` (`RESTRICT`) | |
| assigned_date | TEXT | No | — | | |
| is_active | INTEGER (bool) | No | `true` | | |
| created_at | TEXT | No | `CURRENT_TIMESTAMP` | | |
| modified_at | TEXT | No | `CURRENT_TIMESTAMP` | | Added in this revision |

**Unique constraints:** Partial unique index on `guru_id` `WHERE is_active = 1`.

**Not enforced at the DB level:** the prototype's "only one active Guru per school" rule is an application-level MVP constraint (its own error message calls it out as an MVP limitation) — not baked into the schema, so production can support multiple Gurus per school later without a migration. See §12.

**Table name:** kept as `guru_school_mappings`, not renamed to `guru_school_assignment` — see §12 (review comment 11).

---

### 7.11 `student_class_progress` (associative entity)

**Purpose:** One row per (Student, Class) pair, tracking watch status.

| Column | Type | Nullable | Default | Key | Notes |
|---|---|---|---|---|---|
| id | TEXT | No | UUID | PK | |
| student_id | TEXT | No | — | FK → `users.id` (`CASCADE`) | |
| class_id | TEXT | No | — | FK → `classes.id` (`CASCADE`) | |
| status | TEXT | No | `'NOT_STARTED'` | | `CHECK IN ('NOT_STARTED','WATCHED','ATTENDED_IN_PERSON')` — see §6 for why this stays an enum |
| completed_on | TEXT | Yes | `NULL` | | **Added in this revision** — see below |
| created_at | TEXT | No | `CURRENT_TIMESTAMP` | | |
| modified_at | TEXT | No | `CURRENT_TIMESTAMP` | | |

**Unique constraints:** `(student_id, class_id)`.

`course_id` is **not** stored here (normalized away, derive via `class_id → classes.course_id`).

**`completed_on` (review comment 6):** distinct from `modified_at`, which updates on *every* touch (including a student re-opening an already-completed class). `completed_on` is set once, on first transition into a completed status, and left untouched afterward — giving accurate "when did the student actually finish" reporting instead of a value that drifts on revisits. This is cheap (one nullable column, no new constraints) and directly supports the existing completion-percentage reporting screens, so it's added now rather than deferred.

**Deferred (not added):**
- `completion_percentage` — would require tracking partial video-playback position, a feature that doesn't exist in the approved prototype (the current model is binary: not started / watched / attended). Needs its own player-integration design first.
- `last_accessed_at` — genuinely useful (e.g. a future "recently viewed" feature), but no current screen reads or writes it; the prototype's "Continue Learning" logic is based on ordering, not recency.
- `watch_count` — an analytics nice-to-have with no current consumer (no re-watch counter UI exists).

All three are recorded as future-release recommendations, not built speculatively — see §12.

---

### 7.12 `questions`

**Purpose:** A question asked by a Student — general or tied to a specific class/course. See §6 for why `type`/`visibility`/`status` remain CHECK-constrained enums rather than lookup tables.

| Column | Type | Nullable | Default | Key | Notes |
|---|---|---|---|---|---|
| id | TEXT | No | UUID | PK | |
| student_id | TEXT | No | — | FK → `users.id` (`CASCADE`) | |
| class_id | TEXT | Yes | `NULL` | FK → `classes.id` (`SET NULL`) | Present only for `CLASS_SPECIFIC` questions |
| course_id | TEXT | Yes | `NULL` | FK → `courses.id` (`SET NULL`) | |
| school_id | TEXT | No | — | FK → `schools.id` (`RESTRICT`) | **Kept intentionally** — not derivable after a student's batch changes; see below |
| type | TEXT | No | — | | `CHECK IN ('CLASS_SPECIFIC','GENERAL')` |
| visibility | TEXT | No | `'PRIVATE'` | | `CHECK IN ('PRIVATE','PUBLIC')` |
| status | TEXT | No | `'OPEN'` | | `CHECK IN ('OPEN','ANSWERED','CLOSED')` |
| question_text | TEXT | No | — | | |
| asked_at | TEXT | No | `CURRENT_TIMESTAMP` | | Domain name for the "created" timestamp |
| modified_at | TEXT | No | `CURRENT_TIMESTAMP` | | Renamed from `updated_at` |
| deleted_at | TEXT | Yes | `NULL` | | Prototype hard-deletes; soft-delete recommended for production auditability |

**Check constraints:** `length(question_text) BETWEEN 10 AND 1000`, plus the three enum checks above.

`questions.school_id` is kept (not normalized away like `courses.school_id`) because it is **not** reliably re-derivable after the fact — a student's batch (and school) can change over time, and the school a question was asked "in the context of" must remain a historical fact, not a live lookup.

---

### 7.13 `answers`

**Purpose:** The single answer to a Question, written by a Guru. Strict 1:1 with `questions`.

| Column | Type | Nullable | Default | Key | Notes |
|---|---|---|---|---|---|
| id | TEXT | No | UUID | PK | |
| question_id | TEXT | No | — | FK → `questions.id` (`CASCADE`), **UNIQUE** | Enforces 1:1 |
| guru_id | TEXT | No | — | FK → `users.id` (`RESTRICT`) | |
| answer_text | TEXT | No | — | | |
| answered_at | TEXT | No | `CURRENT_TIMESTAMP` | | Domain name for the "created" timestamp |
| modified_at | TEXT | No | `CURRENT_TIMESTAMP` | | Renamed from `updated_at` — the prototype allows editing an existing answer |

**Check constraints:** `length(answer_text) BETWEEN 5 AND 2000`.

**Threaded reply model (review comment 7):** evaluated and **retained as strict 1:1** for MVP. The approved prototype's own UX and data model are single-answer, not conversational: `POST /api/questions/:id/answer` explicitly updates the existing answer in place if one exists, and the status model is a one-way `OPEN → ANSWERED` transition, not an open-ended thread state. A `question_replies` table (many messages per question, ordered, each with an author) would be a real product/UX change — a back-and-forth Q&A conversation feature — not a schema refinement, so it's recorded as a future recommendation (§12) rather than implemented speculatively.

---

### 7.14 `audit_records` (append-only log)

**Purpose:** System-wide audit trail of significant actions, viewed by Admins. Insert-only.

| Column | Type | Nullable | Default | Key | Notes |
|---|---|---|---|---|---|
| id | TEXT | No | UUID | PK | |
| actor_id | TEXT | Yes | `NULL` | FK → `users.id` (`SET NULL`) | Nullable so historical records survive user deletion |
| actor_name | TEXT | No | — | | **Snapshot**, not derived from `actor_id` |
| actor_role | TEXT | No | — | | **Snapshot** of role at the time of the action |
| action | TEXT | No | — | | e.g. `CREATE`, `UPDATE`, `STATUS_CHANGE` |
| entity_type | TEXT | No | — | | Polymorphic, intentionally not an FK |
| entity_id | TEXT | No | — | | Polymorphic reference |
| description | TEXT | No | — | | |
| ip_address | TEXT | Yes | `NULL` | | **Added in this revision** (review comment 8) |
| device | TEXT | Yes | `NULL` | | **Added** — e.g. "Mobile", "Desktop" |
| browser | TEXT | Yes | `NULL` | | **Added** — user-agent-derived |
| request_id | TEXT | Yes | `NULL` | | **Added** — correlates a log entry back to a specific API request/trace |
| created_at | TEXT | No | `CURRENT_TIMESTAMP` | | |

No `modified_at`/`deleted_at`/`created_by` — this table is immutable by design. The four new fields are all nullable and populated from request context by the (future) API layer — they add no relational complexity, matching the "low-risk, standard practice" bar this revision applied when deciding what to implement now vs. defer.

---

## 8. Constraints

Consolidated view of every `CHECK` and notable `UNIQUE` constraint (also present inline in §7 and in the Drizzle schema files):

| Table | Constraint | Rule |
|---|---|---|
| `users` | CHECK | `email LIKE '%@%'` |
| `users` | CHECK | `date_of_birth IS NULL OR date_of_birth <= CURRENT_TIMESTAMP` |
| `users` | CHECK | `font_size_preference IS NULL OR IN ('STANDARD','LARGE')` |
| `users` | UNIQUE | `email`, `mobile_number` |
| `schools` | CHECK | `length(short_name) <= 20` |
| `schools` | UNIQUE | `short_name` |
| `batches` | CHECK | `duration_years BETWEEN 1 AND 4` |
| `batches` | UNIQUE | `(school_id, name)` |
| `courses` | CHECK | `display_order > 0` |
| `courses` | FK (not CHECK) | `status_code` → `content_statuses.code` |
| `classes` | CHECK | `class_number > 0`, `display_order > 0`, `duration_minutes BETWEEN 5 AND 240` |
| `classes` | FK (not CHECK) | `status_code` → `content_statuses.code` |
| `videos` | CHECK | `duration_minutes BETWEEN 5 AND 240`, `usage_count >= 0` |
| `videos` | UNIQUE | `youtube_video_id` |
| `student_batch_mappings` | UNIQUE (partial) | `student_id` `WHERE is_active = 1` |
| `guru_school_mappings` | UNIQUE (partial) | `guru_id` `WHERE is_active = 1` |
| `student_class_progress` | CHECK | `status IN ('NOT_STARTED','WATCHED','ATTENDED_IN_PERSON')` |
| `student_class_progress` | UNIQUE | `(student_id, class_id)` |
| `questions` | CHECK | `type IN (...)`, `visibility IN (...)`, `status IN (...)`, `length(question_text) BETWEEN 10 AND 1000` |
| `answers` | CHECK | `length(answer_text) BETWEEN 5 AND 2000` |
| `answers` | UNIQUE | `question_id` (enforces 1:1) |

No `UNIQUE(batch_id, display_order)` / `UNIQUE(course_id, display_order)` is proposed on `courses`/`classes` — see §7.6 reordering note.

---

## 9. Index Strategy

All foreign key columns are indexed explicitly — **SQLite/libSQL does not auto-index FK columns**, so this is a deliberate, necessary addition.

| Table | Index | Purpose |
|---|---|---|
| `users` | `UNIQUE(email)`, `UNIQUE(mobile_number)` | Login lookup / duplicate prevention |
| `users` | `(role_code)`, `(is_active)` | Role/active filtering |
| `content_statuses` | *(none needed — PK lookup only)* | |
| `schools` | `UNIQUE(short_name)`, `(is_active)` | |
| `batches` | `UNIQUE(school_id, name)`, `(school_id)`, `(is_active)` | |
| `courses` | `(batch_id)`, `(status_code)`, `(batch_id, display_order)` | |
| `classes` | `(course_id)`, `(status_code)`, `(source_video_id)`, `(course_id, display_order)` | |
| `videos` | `UNIQUE(youtube_video_id)`, `(is_active)`, `(title)` | Title = library search |
| `student_batch_mappings` | `UNIQUE(student_id) WHERE is_active`, `(batch_id)`, `(batch_id, is_active)` | |
| `guru_school_mappings` | `UNIQUE(guru_id) WHERE is_active`, `(school_id)`, `(school_id, is_active)` | |
| `student_class_progress` | `UNIQUE(student_id, class_id)`, `(class_id)`, `(status)` | |
| `questions` | `(student_id)`, `(class_id)`, `(course_id)`, `(school_id, status)`, `(visibility)` | |
| `answers` | `UNIQUE(question_id)`, `(guru_id)` | |
| `audit_records` | `(entity_type)`, `(actor_role)`, `(created_at)`, `(entity_type, entity_id)`, `(request_id)` | Last one added with the new enterprise fields (review comment 8) |

**Search columns:** `users(full_name, email)` and `videos(title)` are currently filtered via substring/`LIKE` matching in the prototype. Standard B-tree indexes help prefix matches only; adopt SQLite FTS5 virtual tables if free-text search across these (or `questions.question_text`) becomes a real requirement.

---

## 10. Audit Strategy

**Column-level audit (every mutable table):** `created_at` + `modified_at`, consistently named (review comment 2). Master/administrative tables (`users`, `schools`, `batches`, `courses`, `classes`, `videos`) additionally get `created_by`/`modified_by` (nullable FK to `users.id`, `ON DELETE SET NULL`).

Not added to: `questions`/`answers`/`student_class_progress` (the actor is already the primary FK on the row — `student_id`/`guru_id` — so a separate audit column would be redundant), or `student_batch_mappings`/`guru_school_mappings` (these are themselves a history log, analogous to `audit_records`).

**Row-level audit (system-wide log):** `audit_records`, now extended with `ip_address`/`device`/`browser`/`request_id` (review comment 8) for request-level forensic context, populated by the future API/middleware layer. `actor_name`/`actor_role` remain deliberate snapshots, independent of the live `actor_id` FK, so the log stays accurate even if a user is later renamed, role-changed, or deleted.

---

## 11. Authentication-Related Considerations (Out of Scope)

Per instructions, authentication mechanics are **not designed here** — this section only names what a future, dedicated **Authentication Design document** will need to cover, so this schema's `users` table doesn't accidentally block it later.

- **`password_hash`** — present now as a placeholder domain column (§7.3). The actual hashing algorithm, salt strategy, and rotation policy belong to the Authentication Design document, not this one.
- **Account status** — `is_active` (§7.3) already models "can this account log in at all." Finer-grained states (e.g. "locked due to failed attempts" vs. "deactivated by an Admin") are an authentication-layer concern.
- **Password change tracking** (e.g. a `password_changed_at` timestamp, useful for "force password reset every N days" policies) — **not added to the schema in this pass.** Recorded here as a consideration for the Authentication Design document, not implemented now, to keep this document's scope strictly to domain/business data.
- **Failed login attempts / lockout** (e.g. a `failed_login_count`, `locked_until`) — same treatment: named here, not added now.
- **Sessions, refresh tokens, OAuth accounts, password-reset tokens** — no tables proposed. These are entirely new tables that belong to the Authentication Design document.

Nothing in the current `users` table design conflicts with adding these later — they would all be additive columns/tables, not a rework.

---

## 12. Open Questions, Deferred Recommendations, and Rejected Suggestions

Organized by review comment for traceability. Items already covered inline in §6/§7 are cross-referenced rather than repeated.

**Deferred to a future release (not implemented now):**

- **`display_order` / `display_sequence` on `schools` and `batches`** (review comment 3) — the approved prototype has no reordering UI for these (unlike `courses`/`classes`, which explicitly have move-up/move-down controls). Adding an unused ordering column now would be exactly the "unnecessary complexity for the MVP" the review asked to avoid. Trivial to add via a migration if/when a real reordering requirement appears.
- **`student_class_progress.completion_percentage` / `last_accessed_at` / `watch_count`** (review comment 6) — see §7.11 for per-field rationale.
- **Threaded `question_replies` model** (review comment 7) — see §7.13/§7.12 for rationale. Would be a genuine product feature change (conversational Q&A), not a schema refinement.
- **UUID v7 instead of v4** (review comment 9) — v7 (time-ordered) gives better B-tree insert locality on high-write tables (`student_class_progress`, `audit_records`, `questions`) than fully-random v4. This is a **performance optimization, not a correctness requirement** — v4 is completely valid for MVP correctness. Recommend adopting v7 uniformly (simpler than mixing strategies per table) via a small dependency (e.g. the `uuidv7` package) once that can be installed and verified; not switched in this pass because this environment has no package-registry access to add/verify a new dependency safely. See `src/db/schema/_helpers.ts` for the exact swap point.
- **Future master tables** (review comment 10) — planned, not implemented:
  - **Application Settings** — a key/value or typed settings table for system-wide configuration (e.g. default font size, session timeout) once such settings exist beyond the current per-user client-side preference.
  - **Generic Lookup Values** — a single generic `lookup_type` + `lookup_value` table pattern, useful once there are many small, rarely-changing enumerations that don't each warrant a dedicated table like `roles`/`content_statuses`. Not needed yet — the current enum count is small and each has a specific, well-understood shape.
  - **Notification Templates** — no notification feature (email/SMS/push) exists anywhere in the approved prototype yet.
  - **Attachments** — no file-upload capability exists anywhere in the approved prototype (videos are referenced by YouTube ID, not uploaded).

**Rejected (retained as originally designed, with rationale):**

- **Separate `remarks` column on master entities** (review comment 4) — no distinct "internal note vs. public description" concept exists anywhere in the approved prototype's screens or types; every entity has exactly one free-text `description` field. Adding a parallel, currently-unused column (and the access-control question of "should Students/Gurus see remarks or only Admins?" that would come with it) is speculative. Revisit if a real internal-notes requirement is approved.
- **`effective_from`/`effective_to` instead of `is_active`** (review comment 5) — retained `is_active` for MVP. The approved prototype's activation/deactivation is a simple two-state toggle everywhere (`PATCH .../status`) with no scheduling UI; `batches` already carries `start_date` + `duration_years`, which gives an implicit temporal window without needing a second date pair on every other table. Effective-dating adds real query complexity (`WHERE effective_from <= now AND (effective_to IS NULL OR effective_to > now)` instead of `WHERE is_active`) for a scheduling need not yet evidenced anywhere. Revisit if a real "schedule future activation/deactivation" feature is requested.
- **Table renames** (review comment 11: `video_library`, `student_batch_assignment`, `guru_school_assignment`) — rejected. The current names (`videos`, `student_batch_mappings`, `guru_school_mappings`) already match the approved prototype's own TypeScript type names (`Video`, `StudentBatchMapping`, `GuruSchoolMapping` in `src/types/`) verbatim. Renaming the database tables away from this established vocabulary would reduce, not improve, consistency with the approved source of truth — the one design principle (§3) that argues most directly against a rename here — for a naming preference that isn't clearly superior on its own merits.

**Still-open, not yet confirmed (carried over from the original design pass):**

- **Normalizing away `courses.school_id` and `student_class_progress.course_id`** — both are derived via a join instead of stored directly (§7.6, §7.11), and several Guru-scoped queries in the prototype filter directly on the denormalized field today. If query performance at scale becomes a concern, reintroducing them as *deliberately* denormalized, trigger-maintained columns is a reasonable future optimization — but that should be a measured performance decision, not a default.
- **`users.mobile_number` uniqueness** — the prototype only checks email uniqueness on create, but login accepts either identifier. Added as `UNIQUE` here; please confirm this is desired (e.g. shared family phone numbers would need a different login strategy).
- **`schools.short_name` / `videos.youtube_video_id` uniqueness** — not enforced at the API layer in the prototype, but both function as natural business keys. Added as `UNIQUE`; flagging in case duplicates are intentionally allowed for some workflow not visible in the current screens.
- **`font_size_preference`** — currently client-only (localStorage), never sent to any API. Added as a nullable column on the assumption cross-device sync is desirable; drop if it should remain client-only.
- **"Live Class Today" / class scheduling** — a recent UI refinement added a placeholder card for this, but no live-scheduling concept exists in the approved prototype's data model. No table proposed; needs its own requirements pass first.
- **Soft delete vs. the prototype's hard deletes** — the prototype hard-deletes `questions`/`answers`/`classes` today. `deleted_at` is added as a production safety net; confirm this changed delete semantics ("gone" → "hidden, filter `WHERE deleted_at IS NULL`") is acceptable.
- **Full-text search** on `questions.question_text` / `videos.title` — not addressed; SQLite FTS5 is the recommended path if/when needed.

---

## 13. Seed Data Recommendations

Only the minimum required to start the application — no sample transactional data:

| Table | Rows | Why |
|---|---|---|
| `roles` | `ADMIN` / `GURU` / `STUDENT` | The `users.role_code` FK requires these to exist. |
| `content_statuses` | `DRAFT` / `PUBLISHED` / `ARCHIVED` | The `courses.status_code` / `classes.status_code` FKs require these to exist. **New in this revision**, alongside the `content_statuses` lookup table itself. |
| `users` | One bootstrap Admin account | A brand-new production database has no way to log in and create the first School/Guru/Student without at least one seeded Admin. Password must be rotated immediately — real credential handling is out of scope (§11). |

Implemented in `src/db/seed.ts` — a standalone script, not wired into app startup:

```bash
npx tsx src/db/seed.ts
```

Explicitly **not** seeded: schools, batches, courses, classes, videos, questions, or any progress/mapping data.

---

## 14. Implementation Notes

**Drizzle schema location:**

```
src/db/
├── client.ts        # Turso connection + typed Drizzle instance (wiring only, no queries)
├── seed.ts           # Minimum seed script — roles + content_statuses + bootstrap admin
└── schema/
    ├── _helpers.ts        # Shared id() / timestamps() / softDelete() column builders
    ├── roles.ts
    ├── content_statuses.ts  # new in this revision
    ├── users.ts
    ├── schools.ts
    ├── batches.ts
    ├── courses.ts
    ├── videos.ts
    ├── classes.ts
    ├── mappings.ts        # student_batch_mappings + guru_school_mappings
    ├── progress.ts        # student_class_progress
    ├── questions.ts       # questions + answers
    ├── audit.ts           # audit_records
    └── index.ts           # barrel export
drizzle.config.ts      # drizzle-kit config (schema path only — no migrations generated)
```

**Could not be verified in this environment:** this sandbox has no network access to the npm registry (`npm install drizzle-orm @libsql/client` and `-D drizzle-kit` both failed with `ECONNRESET`), so these files have **not** been type-checked or linted against the real packages. Before relying on them:

```bash
npm install drizzle-orm @libsql/client
npm install -D drizzle-kit
npx tsc --noEmit
```

Because the packages aren't installed, `src/db/**/*` and `drizzle.config.ts` were added to the root `tsconfig.json`'s `exclude` list so these currently-unresolvable imports don't break the existing prototype's `tsc`/`next build`/lint (all verified still passing). **Remove that exclusion** once the packages above are installed, so these files rejoin normal type-checking.

**Changelog vs. the previous revision of this document** (for reviewers comparing versions):
- Added `content_statuses` lookup table; `courses.status`/`classes.status` changed from CHECK-constrained TEXT to `status_code` FK.
- Renamed `updated_at`/`updated_by` → `modified_at`/`modified_by` across every table.
- Added `modified_at` to `student_batch_mappings`/`guru_school_mappings` (previously missing entirely — a gap, not a deliberate omission).
- Added `student_class_progress.completed_on`.
- Added `audit_records.ip_address` / `.device` / `.browser` / `.request_id` (+ a supporting index on `request_id`).
- Restructured this document into the enterprise outline in §1–§14, and added the review-response summary (§2) and authentication-considerations section (§11).
- No tables renamed, no `display_order`/`remarks`/`effective_from`/`effective_to`/threaded-reply changes made — all documented as deferred or rejected above.
