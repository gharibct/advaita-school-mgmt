# Vedanta Learning — API Design Document

Status: **Design proposal — not yet implemented.** This is a specification only. No route handlers, controllers, service classes, or Drizzle queries are included or implied to exist yet. It maps one-to-one onto the approved prototype (`src/mocks/handlers/`, `src/schemas/`, `src/types/`) and the approved database schema (`docs/database-design.md`).

Target stack: **Next.js App Router**, **TypeScript**, **Turso (libSQL)**, **Drizzle ORM**, **Auth.js (Credentials Provider)**, **Zod**.

---

## 0. How This Document Maps to Prior Approvals

- Every endpoint below corresponds to a real screen/workflow in the approved prototype and a real table in the approved database design. No endpoint was invented speculatively.
- Where this design refines the prototype's actual (mocked) API shape — e.g. adopting `409 Conflict` instead of `400` for duplicate-email, or splitting `PATCH /api/students/:id/batch` into its own Assignment module — the change and its reason are called out explicitly, consistent with the same "document, don't silently assume" discipline used in the database design review.
- Field-level constraints (lengths, ranges, enums) are the single source of truth in `docs/database-design.md` §7–§8; this document does not repeat every constraint verbatim, it references them, to avoid the two documents drifting out of sync.

---

## 1. API Design Principles

### REST Conventions
Resources are nouns, actions are HTTP methods. State-transition actions that don't fit CRUD cleanly (publish a course, reassign a student, reorder classes) are modeled as sub-resource actions (`PATCH /courses/{id}/status`) rather than verbs in the path — this exactly matches the pattern the approved prototype already uses.

### Resource Naming
- Plural nouns for collections: `/schools`, `/batches`, `/courses`, `/classes`, `/videos`, `/questions`, `/users`.
- `kebab-case` for multi-word resources: `/student-batch-assignments`, `/guru-school-assignments`, `/audit-logs`.
- Nested resources only where the child cannot exist without the parent in the approved data model: `/questions/{questionId}/answer` (strict 1:1, per the database design).
- No verbs in URIs except for well-established sub-resource actions on a singular item: `/{id}/status`, `/{id}/reorder`, `/{id}/reset-password`.

### HTTP Methods
| Method | Use |
|---|---|
| `GET` | Read a collection or a single resource. Never mutates state. |
| `POST` | Create a new resource, or trigger a non-idempotent action (e.g. `login`, `reset-password`). |
| `PATCH` | Partial update of an existing resource or a specific state transition (`/status`, `/visibility`). |
| `PUT` | Not used — every update in the approved prototype is partial, so `PATCH` is the sole update verb. Documented here to close the question, not left ambiguous. |
| `DELETE` | Hard delete (only where the approved prototype hard-deletes: `classes`, `questions`; see §6 for the recommended soft-delete refinement). |

### URI Standards
- All lowercase, `kebab-case`, no trailing slash, no file extensions.
- Path parameters identify a single resource by its UUID: `/courses/{courseId}`.
- Query parameters express filtering, sorting, pagination, and search — never identify a specific resource.

### Versioning Strategy
URI-path versioning: every route is prefixed `/api/v1/...`. Chosen over header-based versioning (`Accept: application/vnd.vedanta.v1+json`) because it's simpler to reason about, cache, and document, and because the MVP does not yet need to serve two versions simultaneously. See §16 for the full policy on introducing `/v2`.

### Pagination
Offset-based, via `page` (1-indexed) and `pageSize` query parameters, applied to every collection endpoint. See §10 for the full standard.

### Sorting
`sortBy` + `sortOrder` (`asc`|`desc`) query parameters, with a documented default per endpoint and an allow-list of sortable fields (never an arbitrary raw column name from the client).

### Filtering
Exact-match query parameters mapped directly to the fields already used for filtering in the approved prototype (`schoolId`, `batchId`, `status`, etc.) — no new filter vocabulary invented. Range/comparison filters are not needed anywhere in the approved screens and are therefore not designed for MVP (see §18 for a documented future extension point).

### Search
A single `search` query parameter per collection, documented per module as to which field(s) it matches (substring, case-insensitive) — matching exactly what the approved prototype already searches on (student name/email, video title). See §11.

### Error Handling
A single, consistent error envelope (§5) and status-code mapping (§6) reused across every endpoint. Business-rule violations always return a machine-readable `code` in addition to a human-readable `message`, exactly as the approved prototype's `HandlerError` already does — this design formalizes and extends that convention rather than replacing it.

### Idempotency
`POST` endpoints that create a resource accept an optional `Idempotency-Key` header. If a request with a previously-seen key (per authenticated user) arrives within a 24-hour window, the server returns the original response instead of creating a duplicate. Recommended specifically for `users`, `courses`, `classes`, and `questions` creation, where a network retry after a slow response is the realistic failure mode observed in mobile usage. Not required on every endpoint — `PATCH` status/visibility toggles are already naturally idempotent (setting the same status twice has no additional effect), so no key is needed there.

---

## 2. Authentication

### Session Flow using Auth.js (Credentials Provider)

1. Client submits `identifier` (email or mobile) + `password` to the Credentials Provider's `authorize()` callback.
2. `authorize()` looks up `users` by `email` or `mobile_number` (case-insensitive on email), verifies the password against `password_hash`, and rejects if `is_active = false` — the same two checks the prototype's `requireAuth`/login handler already perform, just against a real hash instead of a plaintext comparison (password hashing itself is out of scope here — see `docs/database-design.md` §11).
3. On success, Auth.js issues a session using the **JWT strategy** (not the database-session strategy). Rationale: a database-session strategy would require its own `sessions`/`accounts`/`verification_tokens` tables via the Auth.js adapter, which is explicitly out of scope for this schema (deferred to the future Authentication Design document, per the database design's §11 boundary). JWT sessions need no additional tables and work well with Turso/edge deployment.
4. The JWT payload is deliberately **minimal**: `userId` and `roleCode` only. It does **not** embed `schoolId`/`batchId`/scope information, even though that would save a lookup — because a Guru's school or a Student's batch can be reassigned at any time (`guru_school_mappings`/`student_batch_mappings`), and a stale token must never grant access to a school/batch the user has since been moved out of. Every request that needs scope re-resolves it server-side from the current active mapping row.
5. The session is transported as an `httpOnly`, `secure`, `sameSite=lax` cookie — replacing the prototype's mock `Authorization: Bearer <userId>` header scheme, which only existed because there was no real auth layer to issue cookies.
6. `GET /api/v1/auth/session` lets the client fetch the current session's public user profile (equivalent to the prototype's `GET /api/auth/me`), for hydrating the client-side auth store on page load.
7. Logout invalidates the session cookie (`POST /api/v1/auth/logout`); since JWT sessions are stateless, this is a client-side cookie-clear plus (optionally) a short server-side denylist if immediate cross-device revocation is required — flagged as a future enhancement (§18), not required for MVP.

### Public APIs
Only:
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/forgot-password`

Every other endpoint requires an authenticated session — there is no anonymous read access anywhere in the approved prototype, including the "public" Q&A feed (it's public *relative to other Students/Gurus*, not to anonymous visitors).

### Protected APIs
Everything else. Enforced at two layers:
1. **Route-group middleware** — a Next.js middleware checks for a valid session on every `/api/v1/*` route except the public list above, returning `401 UNAUTHENTICATED` before any handler code runs.
2. **Per-endpoint role/ownership checks** — see the Authorization Rules in each module's spec (§8), and the summary matrix below.

### Role-Based Authorization Summary

| Module | Admin | Guru | Student |
|---|---|---|---|
| Users | Full CRUD | Read own school's Students/Gurus | Read own profile only |
| Schools | Full CRUD | Read | — |
| Batches | Full CRUD | Read | — |
| Courses | Full CRUD | Read (own school) | Read (own batch, published only) |
| Classes | Full CRUD | Read (own school) | Read (own batch, published only) |
| Video Library | Full CRUD | — | — |
| Student Batch Assignment | Full CRUD | — | — |
| Guru School Assignment | Full CRUD | — | — |
| Student Progress | Read (via Reports) | Read own school's students | Read/write own only |
| Questions | Read all + moderate (status/visibility/delete) | Read own school + moderate own school's | Create/read/update own + read public |
| Answers | — (Admins do not author answers, matching the approved prototype) | Create/update (own school's questions) | Read only |
| Dashboard | Admin dashboard only | Guru dashboard only | Student dashboard only |
| Reports | Full read | — | — |
| Audit Logs | Full read | — | — |

This matrix is a direct transcription of the `requireRole(...)` calls already enforced in every approved prototype handler — no new authorization rule was invented; production simply moves the same checks from mock handlers into real middleware/handlers.

---

## 3. Standard Request Structure

```
Method:      GET | POST | PATCH | DELETE
URL:         /api/v1/{resource}[/{id}][/{sub-resource}]
Headers:
  Content-Type: application/json          (required for POST/PATCH bodies)
  Idempotency-Key: <uuid>                 (optional, see §1)
  Cookie: <auth.js session cookie>        (attached automatically by the browser)
Query:       ?page=1&pageSize=20&sortBy=createdAt&sortOrder=desc&<filters>&search=<term>
Body:        JSON object, present only for POST/PATCH
```

No request ever needs an explicit `Authorization` header in the browser client — the session cookie is sufficient. (A future token-based path for non-browser clients is discussed in §18, not part of MVP.)

---

## 4. Standard Response Structure

**Single resource:**
```json
{ "data": { "...resource fields..." } }
```

**Collection (paginated):**
```json
{
  "data": [ { "...resource..." }, { "...resource..." } ],
  "meta": {
    "page": 1,
    "pageSize": 20,
    "totalItems": 143,
    "totalPages": 8
  }
}
```

**Action confirmation (e.g. delete, reorder):**
```json
{ "data": { "message": "Class deleted." } }
```

This is the prototype's existing `{ data }` envelope, kept unchanged, with `meta` added for pagination (the prototype never paginated, since its mock dataset is small).

---

## 5. Standard Error Response

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Class title, course, class date and YouTube video ID are required.",
    "fieldErrors": {
      "title": ["Class title is required."],
      "youtubeVideoId": ["Enter a valid YouTube video ID."]
    },
    "requestId": "3f9a2b1c-..."
  }
}
```

- `code` and `message` are a direct carry-over of the prototype's existing `HandlerError`/`fail()` shape — every error the prototype already models (`VALIDATION_ERROR`, `NOT_FOUND`, `FORBIDDEN`, `UNAUTHENTICATED`, `ACCOUNT_INACTIVE`, `DUPLICATE_EMAIL`, `GURU_LIMIT_REACHED`, `INVALID_CREDENTIALS`, `INVALID_CURRENT_PASSWORD`, `INTERNAL_ERROR`) becomes a documented code here.
- `fieldErrors` is **new relative to the prototype** (which only ever returned one flat message) — a direct, additive benefit of validating with Zod server-side: its structured issues map naturally to per-field messages, letting the client show inline form errors on a server-side validation failure, not just a toast. Present only on `400 VALIDATION_ERROR` responses; omitted otherwise.
- `requestId` correlates an error back to its `audit_records.request_id` entry (see `docs/database-design.md` §7.14) for support/debugging. Present on every error response, 4xx or 5xx.

RFC 7807 "Problem Details" was considered and **not adopted** — it would add `type`/`title`/`instance` fields with no corresponding need in the approved prototype's error handling, for a cosmetic-only enterprise-format preference. The existing `code`/`message` shape is already machine-readable and already proven against the current client's error-parsing logic (`src/lib/api-client.ts`), so extending it is lower-risk than replacing it.

---

## 6. HTTP Status Code Guidelines

| Status | Meaning | Used For |
|---|---|---|
| `200 OK` | Success | `GET`, `PATCH`, action endpoints (`/status`, `/reorder`), `DELETE` (with a confirmation body — see note) |
| `201 Created` | Resource created | Every resource-creating `POST` (`users`, `schools`, `batches`, `courses`, `classes`, `videos`, `questions`, assignments) |
| `400 Bad Request` | `VALIDATION_ERROR` | Malformed/missing/out-of-range request fields |
| `401 Unauthorized` | `UNAUTHENTICATED`, `ACCOUNT_INACTIVE`, `INVALID_CREDENTIALS` | No session, deactivated account, bad login |
| `403 Forbidden` | `FORBIDDEN` | Authenticated, but role/ownership disallows the action |
| `404 Not Found` | `NOT_FOUND` | Resource ID doesn't exist (or isn't visible to this role — see note) |
| `409 Conflict` | `DUPLICATE_EMAIL`, `GURU_LIMIT_REACHED`, and any other uniqueness/state-conflict violation | **Refinement over the prototype**, which returned `400` for these. `409` is the correct REST status for "the request is well-formed but conflicts with current state," and is adopted here as a deliberate improvement, called out explicitly per instructions. |
| `429 Too Many Requests` | `RATE_LIMITED` | New in production — see §17 |
| `500 Internal Server Error` | `INTERNAL_ERROR` | Unexpected server-side failure |

**Note on `404` vs `403` for cross-tenant access:** where a Guru requests a resource outside their assigned school (e.g. a Student in another school), the approved prototype returns `403 FORBIDDEN` with an explicit message. This design keeps that choice (rather than masking it as `404`) since the prototype's own UX already surfaces "you do not have access to this X" messaging — changing it to a generic 404 would be a UX regression, not an improvement.

**Note on `DELETE` response code:** the approved prototype returns `200` with a `{ message }` body on delete (not `204 No Content`), so the client can display a confirmation toast without a second round trip. This design keeps `200 + body` for the same reason; `204` was considered and rejected as unnecessary churn for no functional gain.

---

## 7. Validation Standards

- Every request body, path parameter, and query parameter is validated with a **Zod schema** before any business logic or database access executes — no handler ever trusts client input directly.
- The approved prototype's client-side Zod schemas (`src/schemas/*.ts`) are the starting point for the corresponding server-side schemas — same field names, same length/range rules — so client and server validation stay in lockstep (the client schema becomes a strict subset check that runs before submission; the server schema is authoritative and re-validates everything, since client-side validation is never trusted alone).
- Storage-level constraints (CHECK constraints, lengths, enums) are defined once, in `docs/database-design.md` §7–§8 — this document's per-endpoint "Validation Rules" reference those rather than re-deriving them, so the two documents can't drift apart.
- Query parameters are coerced and range-checked (`page >= 1`, `1 <= pageSize <= 100`, `sortOrder IN ('asc','desc')`, `sortBy` checked against a per-endpoint allow-list) — never passed through to a query builder unvalidated.
- Enum-valued fields (`status`, `visibility`, `type`, role names) are validated against the exact same value sets documented in the database design (including the two now-lookup-table-backed enums, `roles.code` and `content_statuses.code`) — a value not present in the corresponding lookup table is rejected as `400 VALIDATION_ERROR`, not allowed to hit a FK constraint violation at the database layer.
- Validation failures always return the full set of field errors in one response (`fieldErrors`, §5), not just the first one encountered — friendlier for a client rendering a form with multiple invalid fields at once.

---

## 8. Module-Wise API Specifications

Shared conventions used throughout this section, not repeated per endpoint:
- **Base path** is shown once per module; every endpoint path is relative to it.
- **Standard list query parameters** (`page`, `pageSize`, `sortBy`, `sortOrder`) are omitted from each endpoint's own Query Parameters table unless the endpoint's defaults/allow-list need calling out — see §10 for the shared standard.
- **Standard error scenarios** (`401 UNAUTHENTICATED`, `403 FORBIDDEN`, `500 INTERNAL_ERROR`) apply to every endpoint and are only listed per-endpoint when there's a scenario-specific nuance worth calling out.

### 8.1 Authentication

Base path: `/api/v1/auth`

#### `POST /login`
**Purpose:** Authenticate with email/mobile + password; establish a session.
**Request Body:** `identifier` (string, required), `password` (string, required), `rememberMe` (boolean, required).
**Response Body:** `{ user: PublicUser }` (session cookie set via response headers; no token in the body — see §2).
**Validation Rules:** `identifier` non-empty; `password` non-empty. (Matches `loginSchema` in the prototype.)
**Authorization Rules:** Public.
**Business Rules:** Identifier matches `users.email` (case-insensitive) or `users.mobile_number`; account must be `is_active = true`.
**Error Scenarios:** `401 INVALID_CREDENTIALS` (no match or wrong password), `401 ACCOUNT_INACTIVE` (deactivated).

#### `POST /logout`
**Purpose:** Invalidate the current session.
**Request Body:** none.
**Response Body:** `{ message }`.
**Authorization Rules:** Any authenticated session.

#### `GET /session`
**Purpose:** Fetch the current authenticated user's public profile (replaces the prototype's `GET /api/auth/me`).
**Response Body:** `{ user: PublicUser }`.
**Authorization Rules:** Any authenticated session.
**Error Scenarios:** `401 UNAUTHENTICATED` if no valid session.

#### `POST /forgot-password`
**Purpose:** Trigger a password-reset flow for an identifier.
**Request Body:** `identifier` (string, required).
**Response Body:** `{ message }` — deliberately generic ("if an account exists...") regardless of whether the identifier matched, to avoid user enumeration.
**Validation Rules:** `identifier` min length 3.
**Authorization Rules:** Public.

#### `POST /change-password`
**Purpose:** Change the current user's own password.
**Request Body:** `currentPassword` (string, required), `newPassword` (string, min 6).
**Response Body:** `{ message }`.
**Authorization Rules:** Any authenticated session (self only — there is no "change another user's password" endpoint; that's `POST /users/{id}/reset-password`, Admin-only, §8.2).
**Business Rules:** `currentPassword` must match the stored hash.
**Error Scenarios:** `400 INVALID_CURRENT_PASSWORD`, `400 VALIDATION_ERROR` (new password too short).

---

### 8.2 Users

Base path: `/api/v1/users`

A single module over the `users` table (§7.3 of the database design), discriminated by `roleCode`. This intentionally replaces the prototype's separate `/api/students` and `/api/gurus` handler files — those were two views over the same underlying entity, and the database design already unified them into one `users` table, so the API follows suit. Creating a Student/Guru still accepts an initial batch/school assignment in the same call (matching the prototype's existing single-form UX); **reassigning** an existing Student/Guru afterward is handled by the dedicated Assignment modules (§8.8, §8.9), since that's what those history-tracked mapping tables are specifically for.

#### `GET /`
**Purpose:** List users, filterable by role — replaces `GET /api/students` and `GET /api/gurus`.
**Query Parameters:** `role` (`ADMIN`|`GURU`|`STUDENT`, optional), `schoolId`, `batchId`, `status` (`ACTIVE`|`INACTIVE`), `search` (matches `full_name`/`email`).
**Response Body:** `data[]` of `PublicUser` enriched with `currentSchool`/`currentBatch` (derived from the active mapping row — same enrichment the prototype's `studentWithMapping`/`guruWithMapping` already do) + `meta` (pagination).
**Authorization Rules:** Admin — unrestricted. Guru — implicitly scoped to their own active school (server resolves this from `guru_school_mappings`, not a client-supplied filter that could be spoofed to see another school). Student — not permitted (403); a Student only ever reads their own profile via `GET /users/{id}` with `id = self`.
**Business Rules:** When `role=STUDENT`, results are further scoped to `schoolId`/`batchId` as filtered. Soft-deleted users (`deleted_at IS NOT NULL`, if adopted per the DB design's recommendation) are excluded by default.

#### `GET /{id}`
**Purpose:** Fetch a single user's profile.
**Path Parameters:** `id` (UUID).
**Response Body:** `PublicUser` + role-specific enrichment (current school/batch).
**Authorization Rules:** Admin — any user. Guru — any user in their own school. Student — self only.
**Error Scenarios:** `404 NOT_FOUND`, `403 FORBIDDEN` (Guru requesting a user outside their school; Student requesting anyone but themselves).

#### `POST /`
**Purpose:** Create a new user (Admin, Guru, or Student).
**Request Body:** `role` (required), `fullName`, `email`, `mobileNumber` (all required); `dateOfBirth` (optional); **if `role=STUDENT`:** `batchId` (required — creates the initial `student_batch_mappings` row in the same transaction); **if `role=GURU`:** `schoolId` (required — creates the initial `guru_school_mappings` row).
**Response Body:** The created `PublicUser`, `201`.
**Validation Rules:** `fullName` min 2 chars; `email` valid format; `mobileNumber` matches the approved phone pattern (`^\+?[0-9\s-]{10,15}$`); role-conditional fields required as above.
**Authorization Rules:** Admin only.
**Business Rules:** `email` must be unique across all users (any role). A newly-created account gets a system-generated temporary password (out of scope for hashing detail — see `docs/database-design.md` §11) and `is_active = true`. Creating a Guru enforces the same "one active Guru per school" MVP rule the prototype enforces (`GURU_LIMIT_REACHED`) — an **application-level** rule, not a DB constraint, exactly as documented in the database design.
**Error Scenarios:** `409 DUPLICATE_EMAIL` (refined from the prototype's `400`), `409 GURU_LIMIT_REACHED` (refined from `400`), `400 VALIDATION_ERROR`, `404 NOT_FOUND` (invalid `batchId`/`schoolId`).

#### `PATCH /{id}`
**Purpose:** Update profile fields (name, email, mobile, date of birth, profile image).
**Request Body:** Partial — any subset of the above.
**Response Body:** Updated `PublicUser`.
**Authorization Rules:** Admin — any user. A user may update their own non-role/non-status fields (self-service profile edit) — this is new relative to the prototype (which only exposes Admin-driven `PATCH /api/students/:id`), added because "edit my own profile" is an obviously-expected production capability even though the current prototype's Student/Guru screens don't yet have that form. Flagged here rather than silently assumed.
**Error Scenarios:** `409 DUPLICATE_EMAIL` if the new email collides with another account.

#### `PATCH /{id}/status`
**Purpose:** Activate/deactivate an account.
**Request Body:** `status` (`ACTIVE`|`INACTIVE`, required).
**Authorization Rules:** Admin only.
**Business Rules:** Deactivating a Guru also deactivates their current `guru_school_mappings` row (matches the prototype's existing cascade behavior).

#### `POST /{id}/reset-password`
**Purpose:** Admin-triggered password reset for another user.
**Response Body:** `{ message }`.
**Authorization Rules:** Admin only.

---

### 8.3 Schools

Base path: `/api/v1/schools`

#### `GET /`
**Query Parameters:** `status`, `search` (matches `name`/`short_name`).
**Authorization Rules:** Admin, Guru — read only.

#### `GET /{id}`
**Authorization Rules:** Admin, Guru, Student — all read.

#### `POST /`
**Request Body:** `name`, `shortName`, `description`, `location`, `contactEmail`, `contactPhone` (all required per `schoolSchema`).
**Authorization Rules:** Admin only.
**Business Rules:** New rows default `is_active = true`. `shortName` recommended unique (database design §12, open question) — if adopted, a duplicate returns `409`.
**Error Scenarios:** `400 VALIDATION_ERROR`, `409 DUPLICATE_SHORT_NAME` (only if the uniqueness recommendation is adopted).

#### `PATCH /{id}`
**Authorization Rules:** Admin only.

#### `PATCH /{id}/status`
**Request Body:** `status` (`ACTIVE`|`INACTIVE`).
**Authorization Rules:** Admin only.

---

### 8.4 Batches

Base path: `/api/v1/batches`

#### `GET /`
**Query Parameters:** `schoolId`, `status`.
**Authorization Rules:** Admin — unrestricted. Guru — implicitly scoped to their own school (server-resolved, same pattern as §8.2).

#### `GET /{id}`
**Authorization Rules:** Admin, Guru (own school), Student (own batch).

#### `POST /`
**Request Body:** `name`, `schoolId`, `startDate`, `durationYears` (1–4), `description`.
**Authorization Rules:** Admin only.
**Business Rules:** `(schoolId, name)` recommended unique (database design §12) — duplicate returns `409`.
**Error Scenarios:** `400 VALIDATION_ERROR` (e.g. `durationYears` out of range), `404 NOT_FOUND` (invalid `schoolId`).

#### `PATCH /{id}`
**Authorization Rules:** Admin only.

#### `PATCH /{id}/status`
**Authorization Rules:** Admin only.

---

### 8.5 Courses

Base path: `/api/v1/courses`

#### `GET /`
**Query Parameters:** `schoolId`, `batchId`, `status`.
**Authorization Rules:** Admin — unrestricted. Guru — scoped to own school, `schoolId` filter further narrows within it. Student — scoped to own batch, `status=PUBLISHED` implicitly enforced (a Student never sees `DRAFT`/`ARCHIVED` courses, regardless of query params).

#### `GET /{id}`
**Authorization Rules:** Same scoping as list.
**Error Scenarios:** `403 FORBIDDEN` (Guru/Student requesting a course outside their scope).

#### `POST /`
**Request Body:** `title`, `batchId`, `textOrBookName`, `description`.
**Response Body:** Created course, `statusCode` defaults to `DRAFT`, `displayOrder` computed as `(sibling count + 1)`.
**Authorization Rules:** Admin only.
**Business Rules:** No `durationYears` field (removed from the Course entity per the approved prototype's later revision — duration now lives only on `batches`).
**Error Scenarios:** `404 NOT_FOUND` (invalid `batchId`).

#### `PATCH /{id}`
**Authorization Rules:** Admin only.

#### `PATCH /{id}/status`
**Request Body:** `statusCode` (`DRAFT`|`PUBLISHED`|`ARCHIVED`).
**Authorization Rules:** Admin only.
**Business Rules:** Value must exist in `content_statuses` — see §7.

#### `PATCH /reorder`
**Purpose:** Bulk-update `display_order` for all sibling courses within a batch (drag/move-up/move-down in the admin UI).
**Request Body:** `orderedIds` (array of course UUIDs, in the desired order).
**Authorization Rules:** Admin only.
**Business Rules:** All IDs must belong to the same `batchId`; the endpoint assigns `display_order = index + 1` for each. No partial success — either the whole reorder applies or none of it does (single transaction).

#### `POST /from-videos`
**Purpose:** Create a course and its classes in one step from selected Video Library entries.
**Request Body:** `batchId`, `title`, `textOrBookName`, `description`, `selections` (array of `{ videoId, title, sequence }`, min 1).
**Response Body:** `{ course, classes[] }`, `201`.
**Business Rules:** Each generated class's `youtubeVideoId`/`durationMinutes`/`description` are copied from the source video at creation time (database design §7.7); `source_video_id` is set for provenance; each referenced video's `usage_count` is incremented; classes are created as `PUBLISHED` (matching the prototype's existing behavior — content sourced from an already-vetted library video skips the draft step).
**Error Scenarios:** `400 VALIDATION_ERROR` (no selections), `404 NOT_FOUND` (invalid `batchId` or a `videoId` in `selections`).

---

### 8.6 Classes

Base path: `/api/v1/classes`

#### `GET /`
**Query Parameters:** `courseId` (**required**), `status`.
**Authorization Rules:** Admin — unrestricted (within the course). Guru — course must belong to their school. Student — course must belong to their batch, and only `PUBLISHED` classes are returned.
**Error Scenarios:** `400 VALIDATION_ERROR` (`courseId` missing — matches the prototype's existing hard requirement), `403 FORBIDDEN`.

#### `GET /{id}`
**Authorization Rules:** Same scoping, resolved via the class's parent course.

#### `POST /`
**Request Body:** `title`, `courseId`, `classDate`, `youtubeVideoId`, `durationMinutes` (5–240), `description`.
**Response Body:** Created class; `classNumber`/`displayOrder` computed as `(sibling count + 1)`; `statusCode` defaults `DRAFT`.
**Authorization Rules:** Admin only.
**Error Scenarios:** `404 NOT_FOUND` (invalid `courseId`).

#### `PATCH /{id}`
**Authorization Rules:** Admin only.

#### `DELETE /{id}`
**Purpose:** Permanently remove a class.
**Authorization Rules:** Admin only.
**Business Rules:** Matches the prototype's hard-delete behavior. The database design recommends soft delete (`deleted_at`) as a production safety net — if adopted, this becomes a soft delete and the response body is unchanged, only the underlying row's fate differs.

#### `PATCH /{id}/status`
**Request Body:** `statusCode`.
**Authorization Rules:** Admin only.

#### `PATCH /reorder`
**Request Body:** `orderedIds` (class UUIDs within one course).
**Authorization Rules:** Admin only.
**Business Rules:** Same bulk-reorder semantics as `courses/reorder` (§8.5), scoped to one `courseId`; also reassigns `class_number` to match the new order, matching the prototype's existing behavior.

---

### 8.7 Video Library

Base path: `/api/v1/videos`

Module named "Video Library" per convention; the underlying resource path and database table both remain `videos` — renaming was reviewed and rejected in the database design (§12, review comment 11) to preserve consistency with the approved prototype's own type name (`Video`).

#### `GET /`
**Query Parameters:** `search` (matches `title`), `status`.
**Authorization Rules:** Admin only — the Video Library is an authoring tool, never exposed to Guru/Student.

#### `GET /{id}`
**Authorization Rules:** Admin only.

#### `GET /{id}/usage`
**Purpose:** List every class generated from this video (for the "where is this used" admin screen).
**Response Body:** `data[]` of `{ classId, classTitle, courseId, courseTitle }`.
**Authorization Rules:** Admin only.

#### `POST /`
**Request Body:** `title`, `youtubeVideoId`, `thumbnailUrl` (optional), `durationMinutes` (5–240), `originalClassDate`, `description`.
**Authorization Rules:** Admin only.
**Business Rules:** `youtube_video_id` recommended unique (database design §12) — duplicate returns `409`. `usage_count` initializes to `0`.

#### `PATCH /{id}`
**Authorization Rules:** Admin only.

---

### 8.8 Student Batch Assignment

Base path: `/api/v1/student-batch-assignments`

A dedicated module over `student_batch_mappings` (database design §7.9). Initial assignment happens as part of `POST /users` (§8.2); this module handles **reassignment** — replacing the prototype's `PATCH /api/students/{id}/batch` with a resource-oriented shape that matches the history-tracked table it operates on.

#### `GET /`
**Purpose:** View assignment history (audit/reporting use).
**Query Parameters:** `studentId`, `batchId`, `schoolId` (derived filter, resolved via `batches.school_id`), `isActive`.
**Response Body:** `data[]` of assignment records, newest first.
**Authorization Rules:** Admin only.

#### `POST /`
**Purpose:** Reassign a Student to a different Batch.
**Request Body:** `studentId` (required), `batchId` (required).
**Response Body:** The newly-created active assignment, `201`.
**Authorization Rules:** Admin only.
**Business Rules:** Atomic: the student's current active mapping row is set `is_active = false` (and `modified_at` updated), and a new row is inserted with `is_active = true`, `assignedDate = today`. Enforced by the partial unique index on `(student_id) WHERE is_active` — exactly one active assignment per student at all times.
**Error Scenarios:** `404 NOT_FOUND` (invalid `studentId`/`batchId`).

---

### 8.9 Guru School Assignment

Base path: `/api/v1/guru-school-assignments`

Same pattern as §8.8, over `guru_school_mappings` (database design §7.10). Replaces `PATCH /api/gurus/{id}/school`.

#### `GET /`
**Query Parameters:** `guruId`, `schoolId`, `isActive`.
**Authorization Rules:** Admin only.

#### `POST /`
**Request Body:** `guruId`, `schoolId`.
**Authorization Rules:** Admin only.
**Business Rules:** Same atomic reassignment pattern as §8.8. Also re-checks the "one active Guru per school" MVP rule (application-level, not a DB constraint) before creating the new active row.
**Error Scenarios:** `404 NOT_FOUND`, `409 GURU_LIMIT_REACHED`.

---

### 8.10 Student Progress

Base path: `/api/v1/progress`

Over `student_class_progress` (database design §7.11).

#### `GET /students/{studentId}`
**Purpose:** A student's full course/class completion breakdown — powers the Student Home and Guru's student-detail screens.
**Path Parameters:** `studentId`.
**Response Body:** `{ student, batch, school, overallPercentage, totalClasses, completedClasses, courseSummaries[] }`, each summary including per-class status.
**Authorization Rules:** Student — self only. Guru — any student in their own school. Admin — any student.
**Error Scenarios:** `403 FORBIDDEN` (Student requesting another student's progress; Guru requesting a student outside their school).

#### `POST /`
**Purpose:** Record/update a Student's watch status for one class (mark as watched / attended in person).
**Request Body:** `classId` (required), `status` (`WATCHED`|`ATTENDED_IN_PERSON`|`NOT_STARTED`, required).
**Response Body:** The upserted progress record, including `completedOn` (set once, on first transition into a completed status — database design §7.11).
**Authorization Rules:** Student only, and only for classes within their own currently-assigned batch.
**Business Rules:** Upsert on `(student_id, class_id)` — updates the existing row if present, else inserts. `modified_at` always updates; `completed_on` is only set the first time the status becomes `WATCHED`/`ATTENDED_IN_PERSON`, and is never overwritten by a later re-mark.
**Error Scenarios:** `403 FORBIDDEN` (class doesn't belong to the student's current batch), `404 NOT_FOUND` (invalid `classId`).

#### `GET /guru-view`
**Purpose:** Guru/Admin roster view of student completion, for the progress-tracking screens.
**Query Parameters:** `schoolId`, `batchId`, `courseId`, `completionStatus` (`NOT_STARTED`|`IN_PROGRESS`|`COMPLETED`).
**Authorization Rules:** Guru — implicitly scoped to own school. Admin — `schoolId` filter optional/unscoped.

---

### 8.11 Questions

Base path: `/api/v1/questions`

#### `GET /`
**Query Parameters:** `scope` (`mine`|`public`|`all`, Student-only distinction), `type`, `status`, `visibility`, `classId`, `courseId`, `schoolId` (Admin only), `search` (matches `question_text`).
**Authorization Rules:** Student — sees own questions (any visibility/status) plus every `PUBLIC` question in their school. Guru — sees every question in their own school. Admin — sees everything, `schoolId` filter optional.

#### `GET /{id}`
**Authorization Rules:** Student — own question, or any `PUBLIC` one. Guru — any question in their school. Admin — any.
**Error Scenarios:** `403 FORBIDDEN` (Student requesting another student's `PRIVATE` question).

#### `POST /`
**Request Body:** `classId` (optional — presence determines `type=CLASS_SPECIFIC` vs `GENERAL`), `questionText` (10–1000 chars).
**Response Body:** Created question, `201`. `visibility` defaults `PRIVATE`, `status` defaults `OPEN`.
**Authorization Rules:** Student only.
**Business Rules:** If `classId` is supplied, the class must belong to a course within the student's current batch; `schoolId`/`courseId` are derived server-side from the student's current assignment and the class, never trusted from the client.
**Error Scenarios:** `403 FORBIDDEN` (class outside the student's batch), `404 NOT_FOUND` (invalid `classId`).

#### `PATCH /{id}`
**Purpose:** Edit question text.
**Request Body:** `questionText`.
**Authorization Rules:** Student — own question only. Admin/Guru — any question in scope (moderation).

#### `DELETE /{id}`
**Authorization Rules:** Admin, Guru (own school) — moderation only; a Student cannot delete their own question via this design (matches the approved prototype, which exposes delete only to Admin/Guru).

#### `PATCH /{id}/status`
**Request Body:** `status` (`OPEN`|`ANSWERED`|`CLOSED`).
**Authorization Rules:** Admin, Guru (own school).

#### `PATCH /{id}/visibility`
**Request Body:** `visibility` (`PRIVATE`|`PUBLIC`).
**Authorization Rules:** Admin, Guru (own school).

---

### 8.12 Answers

Base path: `/api/v1/questions/{questionId}/answer`

Nested under Questions, reflecting the strict 1:1 relationship in the database design (§7.13). Not a standalone top-level collection — an Answer has no independent existence without its Question.

#### `GET /`
**Purpose:** Fetch the answer to a question, if one exists.
**Path Parameters:** `questionId`.
**Response Body:** `Answer`, or `404` if unanswered.
**Authorization Rules:** Same visibility rules as the parent question (§8.11).

#### `POST /`
**Purpose:** Create or edit the answer (matches the approved prototype's exact behavior: creates if none exists, otherwise updates the existing one in place — a threaded-reply model was evaluated and rejected for MVP, see database design §12).
**Request Body:** `answerText` (5–2000 chars).
**Response Body:** The created/updated `Answer`, plus the parent question with `status` now `ANSWERED`.
**Authorization Rules:** Guru only (own school's questions) — matches the approved prototype, where even Admin cannot author an answer.
**Business Rules:** Answering a question sets the parent `questions.status = ANSWERED` atomically in the same transaction.
**Error Scenarios:** `403 FORBIDDEN` (question outside the Guru's school), `400 VALIDATION_ERROR`.

---

### 8.13 Dashboard

Base path: `/api/v1/dashboard`

Read-only, role-specific aggregation endpoints. No query parameters — each dashboard is scoped entirely to the requesting user's own role/identity server-side.

#### `GET /student`
**Response Body:** `{ school, batch, overallPercentage, totalClasses, completedClasses, continueLearning, liveClassToday, courseCards[], pendingClasses[], recentClasses[], publicQuestions[] }` — matches the Student Home screen exactly, including the `liveClassToday` field, which remains `null` until a live-class-scheduling feature is designed (database design §12, still-open item).
**Authorization Rules:** Student only, self-scoped.

#### `GET /guru`
**Response Body:** `{ school, totalBatches, totalStudents, totalCourses, averageCompletion, attendanceSummary, pendingQuestions, recentlyAnswered[], studentsRequiringAttention[] }`.
**Authorization Rules:** Guru only, scoped to their own school.

#### `GET /admin`
**Response Body:** `{ totalSchools, totalBatches, totalCourses, totalClasses, totalStudents, totalGurus, activeStudents, averageCompletion, pendingQuestions, recentActivity[] }`.
**Authorization Rules:** Admin only.

---

### 8.14 Reports

Base path: `/api/v1/reports`

All Admin-only, read-only, aggregation endpoints powering the Reports screen. None of these accept a `page`/`pageSize` — each returns one row per School/Batch/Course/Class, which is bounded by the org's own hierarchy size, not user-generated volume.

| Endpoint | Query Parameters | Purpose |
|---|---|---|
| `GET /completion-by-school` | — | Average completion % per school |
| `GET /completion-by-batch` | `schoolId` (optional) | Average completion % per batch |
| `GET /completion-by-course` | `batchId` (optional) | Average completion % per course |
| `GET /class-wise-completion` | `courseId` (**required**) | Per-class completion count within a course |
| `GET /watched-vs-attended` | — | Org-wide counts: watched vs. attended-in-person vs. not-started |
| `GET /pending-students` | — | Students below 30% completion, sorted ascending |
| `GET /qna-status-summary` | — | Question counts by status/type/visibility |
| `GET /pending-guru-responses` | — | Open-question count per school, with the assigned Guru's name |

**Authorization Rules:** Admin only, for all eight.
**Business Rules:** Every percentage is computed from `student_class_progress` joined through the active `student_batch_mappings` — never a stored/cached aggregate, matching the approved prototype (these are read-model queries, not materialized tables; caching is a future performance concern, §18, not a schema concern).

---

### 8.15 Audit Logs

Base path: `/api/v1/audit-logs`

#### `GET /`
**Purpose:** Browse the system-wide audit trail.
**Query Parameters:** `entityType`, `entityId`, `actorId`, `actorRole`, `action`, `dateFrom`, `dateTo` (all optional, all combinable).
**Response Body:** `data[]` of `AuditRecord` (database design §7.14), newest first, + `meta` (pagination — this is the one collection in the whole API guaranteed to grow unboundedly, so pagination here is not optional).
**Authorization Rules:** Admin only.
**Business Rules:** Read-only; there is no create/update/delete endpoint for audit records anywhere in this API — every audit row is written internally by the API layer as a side effect of other write operations, never via a direct client-facing write endpoint. See §13.

---

## 9. File Upload APIs

The approved prototype has `profileImageUrl`, `thumbnailUrl`, and `coverImageUrl` fields in its data model, but no working upload flow anywhere in its UI — these are currently plain URL strings with no producer. This section designs the production upload path those fields need, without assuming a specific object-storage vendor.

### MVP Approach: Direct Upload
For the two concrete, approved use cases (Profile Image, Video Thumbnail), a simple multipart upload endpoint is sufficient at MVP scale (small images, low volume):

#### `POST /api/v1/uploads/profile-image`
**Purpose:** Upload/replace the current user's profile image.
**Request Body:** `multipart/form-data`, single `file` field.
**Response Body:** `{ url: string }` — the resulting public URL, which the client then `PATCH`es onto `users.profile_image_url` via §8.2.
**Validation Rules:** Content-type restricted to `image/jpeg|image/png|image/webp`; max size (e.g. 2 MB) enforced server-side before any storage write.
**Authorization Rules:** Any authenticated user, self only.

#### `POST /api/v1/uploads/video-thumbnail`
**Purpose:** Upload a thumbnail image for a Video Library entry.
**Request Body:** `multipart/form-data`, single `file` field.
**Response Body:** `{ url: string }`, to be set on `videos.thumbnail_url` via §8.7.
**Validation Rules:** Same as above.
**Authorization Rules:** Admin only.

Both endpoints store the file in an external object store (e.g. S3-compatible storage, Cloudflare R2, or Vercel Blob — vendor choice deliberately left open, since Turso/libSQL has no native blob storage) and return only the resulting URL; the binary itself is never stored in, or proxied through, the relational database.

### Future: Presigned Upload Pattern
As upload volume/size grows (e.g. if a future "attachments" feature allows larger files), the recommended evolution is a two-step **presigned URL** pattern instead of routing bytes through the Next.js API:
1. `POST /api/v1/uploads/presign` — client requests a short-lived, scoped upload URL for a given file name/content-type.
2. Client uploads the file **directly** to the object store using that URL.
3. Client confirms completion back to the API (`POST /api/v1/attachments` — see below), which records the final metadata.

This avoids holding large file bodies in server memory and scales independently of the Next.js deployment. Not needed for the MVP's two small, low-volume image use cases — documented here as the designed evolution path, not built now.

### Future: Generic Attachment Support
Ties directly to the "Attachments" future master table already flagged in `docs/database-design.md` §12. A future `attachments` table (`id`, `entityType`, `entityId`, `fileUrl`, `fileName`, `mimeType`, `sizeBytes`, `uploadedBy`, `createdAt`) would back a generic module:
- `POST /api/v1/attachments` — register an uploaded file against any entity (polymorphic, same pattern as `audit_records.entity_type`/`entity_id`).
- `GET /api/v1/attachments?entityType=&entityId=` — list attachments for a given entity.
- `DELETE /api/v1/attachments/{id}`.

Not implemented now — no approved screen or workflow needs generic attachments yet.

---

## 10. Pagination Standards

Applied to every collection endpoint except the eight Reports endpoints (§8.14, which return one row per hierarchy node, not per user-generated record).

**Request:**
```
?page=1&pageSize=20
```
- `page` — 1-indexed, defaults to `1`.
- `pageSize` — defaults to `20`, capped at `100` (a request for more is silently clamped, not rejected, to keep the client resilient).

**Response:**
```json
{
  "data": [ /* pageSize or fewer items */ ],
  "meta": { "page": 1, "pageSize": 20, "totalItems": 143, "totalPages": 8 }
}
```

**Strategy:** offset-based (`LIMIT`/`OFFSET`), chosen for MVP simplicity and because every paginated collection here is admin-facing and browsed by page number in the UI (not an infinite-scroll feed where cursor-based pagination would matter more). `audit_records` — the one table guaranteed to grow without bound — is the most likely candidate to eventually need cursor-based (`?cursor=<opaque>`) pagination for consistent performance at very large offsets; recorded as a future enhancement (§18), not needed at MVP data volumes.

---

## 11. Search APIs

There is no separate `/search` endpoint — search is a `search` query parameter on the relevant collection endpoint, matching exactly what's searchable in the approved prototype today:

| Module | Field(s) Searched | Match Type |
|---|---|---|
| Users | `full_name`, `email` | Case-insensitive substring |
| Schools | `name`, `short_name` | Case-insensitive substring |
| Video Library | `title` | Case-insensitive substring |
| Questions | `question_text` | Case-insensitive substring |

**MVP implementation:** SQL `LIKE '%term%'`, matching the prototype's own client-side filtering logic. **Future enhancement:** SQLite/libSQL FTS5 virtual tables for `videos.title` and `questions.question_text` if free-text relevance ranking (not just substring matching) becomes a real requirement — already flagged as a recommendation in `docs/database-design.md` §9/§12, repeated here for API-design completeness.

---

## 12. Reporting APIs

Covered in full in §8.14. Two cross-cutting design notes:

- **No report accepts a date-range filter in the approved prototype**, so none is designed here — every report is a current-state snapshot (e.g. "completion right now," not "completion as of last month"). A future historical/trend reporting capability would need its own data model (e.g. periodic snapshot tables), not just an API parameter — flagged in §18, not designed now.
- **Reports are computed on read**, not pre-aggregated/cached. At current expected data volumes (a handful of schools, a few thousand students) this is appropriate; if/when it becomes a performance concern, the recommended evolution is a scheduled materialization job populating summary tables, not an API contract change — the endpoint shapes above would stay identical.

---

## 13. Audit Logging Strategy

- **Every mutating request** (`POST`, `PATCH`, `DELETE` that succeeds) writes exactly one `audit_records` row (`docs/database-design.md` §7.14), capturing `actor_id`/`actor_name`/`actor_role` (snapshotted at write time), `action`, `entity_type`/`entity_id`, a human-readable `description`, and the request-context fields added in the database review: `ip_address`, `device`, `browser`, `request_id`.
- **This happens at the API layer, as cross-cutting middleware/interceptor logic** — not something each individual endpoint spec needs to repeat, and not something any endpoint exposes a way to opt out of or write to directly (§8.15 is read-only by design).
- **`request_id`** is generated once per incoming request (e.g. a `crypto.randomUUID()` at the top of the request pipeline) and threaded through: it appears in the audit row, and in the `error.requestId` field (§5) if that same request fails — giving a direct way to correlate a user's bug report with its exact audit trail entry.
- **Read (`GET`) requests are not audited** — matching the approved prototype's scope (its own `/admin/audit` screen only ever shows mutations: creates, status changes, reassignments), and avoiding an audit table growing an order of magnitude faster for no investigative benefit.
- **Failed requests are not audited as business events** — a `403`/`404`/`400` doesn't represent a state change worth logging in the same table; if operational failure monitoring is needed later, that's a logging/observability concern (§18), not this audit trail.

---

## 14. API Security Guidelines

- **Session cookies**: `httpOnly`, `secure`, `sameSite=lax` — never accessible to client-side JavaScript, mitigating XSS-based session theft.
- **CSRF**: Auth.js's built-in CSRF token handling covers the login flow; state-changing `POST`/`PATCH`/`DELETE` requests from the same-origin web client rely on `sameSite=lax` cookies plus origin-checking middleware (reject cross-origin state-changing requests outright).
- **Authorization is enforced server-side on every request**, never inferred from client-supplied fields (e.g. a Guru's `schoolId` scope is always resolved from `guru_school_mappings` server-side, never accepted as a request parameter that implicitly grants access — this is the same principle already applied to the JWT design in §2).
- **Input validation (§7) is the first line of defense** against injection — combined with Drizzle's parameterized queries (no raw SQL string concatenation anywhere in this design), SQL injection is structurally prevented, not just filtered.
- **Least-privilege role checks**: every endpoint's Authorization Rules (§8) are an explicit allow-list, not a deny-list — a role not mentioned is implicitly forbidden, matching the approved prototype's `requireRole([...])` pattern exactly.
- **Sensitive fields never round-trip to the client**: `password_hash` is never included in any `PublicUser`-shaped response, matching the prototype's existing `toPublicUser()` stripping.
- **Rate limiting** on authentication endpoints specifically (§17) to blunt credential-stuffing/brute-force attempts — the single highest-value target in this API surface.
- **HTTPS-only** in production (enforced at the platform/hosting layer, not an API design concern per se, but stated here for completeness).

---

## 15. API Naming Standards

- Resource paths: plural nouns, `kebab-case` (`/student-batch-assignments`).
- Query/body field names: `camelCase` in JSON (matching the prototype's existing TypeScript types and client code) — this is a deliberate, documented departure from the database's `snake_case` column convention; the ORM/mapping layer translates between them, exactly as Drizzle's `$inferSelect`/column definitions already do in the approved schema (`schoolId` in JSON ↔ `school_id` in SQL).
- Boolean fields: `isActive`, not `active` or `status` — matches the database's `is_active` naming convention (database design §4), carried through to the API surface.
- Status/enum values: `UPPER_SNAKE_CASE` string literals (`PUBLISHED`, `ATTENDED_IN_PERSON`) — matches every enum already defined in `src/types/common.ts` verbatim; no case-convention translation happens for these values specifically, since the client, API, and database should all recognize the exact same literal.
- Timestamps: ISO-8601 strings in both directions (`"2026-07-21"` or full datetime), matching the database design's `TEXT` timestamp convention.
- Sub-resource actions: always a noun after the ID (`/status`, `/visibility`, `/reorder`), never a verb (`/publish`, `/archive`) — keeps the method (`PATCH`) as the verb and the path as the noun, consistently.

---

## 16. API Versioning Strategy

- Every route lives under `/api/v1/`. This is the only version that will ever exist for the MVP scope described in this document.
- **A `/v2` is introduced only for a breaking change** — a changed response shape, a removed/renamed field, or a changed status-code contract on an existing endpoint. Additive changes (a new optional field, a new endpoint, a new optional query parameter) never require a version bump — clients must already be written to ignore unknown fields.
- **No sunset date is set for `/v1` at design time** — deprecation policy (how long `v1` and `v2` run in parallel) is an operational decision to make when `v2` is actually needed, not something to speculate about now.
- Auth.js's own internal routes (`/api/auth/callback/credentials`, `/api/auth/csrf`, etc.) are framework-managed and **not versioned** under `/v1` — they're a separate, standard surface the Credentials Provider owns, distinct from this application's own `/api/v1/auth/*` convenience endpoints (login/logout/session/forgot-password/change-password) described in §8.1.

---

## 17. Rate Limiting Considerations

Not implemented in the approved prototype (a mock API has no abuse surface); required for production. Recommended policy, to be enforced at the edge/middleware layer (specific implementation — e.g. Upstash Redis, Vercel's built-in edge rate limiting — is an infrastructure choice, not part of this API design):

| Scope | Limit (indicative) | Rationale |
|---|---|---|
| `POST /auth/login` | ~5 attempts / 15 min / identifier+IP | Blunt credential-stuffing/brute-force without locking out a legitimate user who mistypes a password twice |
| `POST /auth/forgot-password` | ~3 / hour / identifier | Prevent triggering the reset flow as a spam/enumeration vector |
| All other authenticated endpoints | A generous per-user ceiling (e.g. ~300 requests / 5 min) | Catches runaway client bugs/loops, not normal usage patterns |

Exceeding a limit returns `429 Too Many Requests` with the standard error envelope (`code: "RATE_LIMITED"`) and a `Retry-After` header.

---

## 18. Future API Enhancements

Recorded here, explicitly **not** designed or built now, each tied back to its origin:

- **Token-based auth for non-browser clients** (§2, §3) — a future mobile app or external integration would need a Bearer-token/API-key path alongside the cookie-based session, since a native app can't rely on browser cookie handling.
- **Cursor-based pagination for `audit_records`** (§10) — once the audit log grows large enough that deep-offset pagination becomes slow.
- **SQLite FTS5-backed search** for `videos.title` and `questions.question_text` (§11) — once substring `LIKE` matching stops being sufficient (relevance ranking, typo tolerance).
- **Historical/trend reporting** (§12) — date-ranged and time-series variants of the current point-in-time reports, requiring periodic snapshot tables, not just new query parameters.
- **Generic Attachments module** (§9) — once a real use case for arbitrary file attachments (beyond profile image / video thumbnail) is approved.
- **Notification APIs** — tied to the "Notification Templates" future master table already flagged in the database design; no notification feature (email/SMS/push) exists in the approved prototype yet.
- **Application Settings API** — a key/value configuration endpoint, tied to the same-named future master table in the database design.
- **Real-time updates** (WebSocket/SSE) for the Q&A feed — "a Guru just answered your question" as a live push rather than requiring a page refresh; no such requirement exists in the approved prototype today.
- **Bulk import APIs** (e.g. CSV upload of Students into a Batch) — a realistic future Admin convenience, not present in any approved screen yet.
- **Immediate cross-device session revocation** (§2) — a server-side denylist for JWT sessions, if "log out my other devices" becomes a real requirement beyond the MVP's simple client-side cookie clear.
- **`/v2` and a formal deprecation/sunset policy** (§16) — deferred until a genuine breaking change is needed.
