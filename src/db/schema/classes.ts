import { sql } from "drizzle-orm";
import { check, index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { idColumn, softDeleteColumn, timestampColumns } from "./_helpers";
import { contentStatuses } from "./content_statuses";
import { courses } from "./courses";
import { users } from "./users";
import { videos } from "./videos";

/**
 * An individual recorded class/session within a Course.
 * `status_code` references the shared `content_statuses` lookup — see
 * content_statuses.ts and courses.ts for the same pattern.
 */
export const classes = sqliteTable(
  "classes",
  {
    id: idColumn(),
    courseId: text("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "restrict" }),
    classNumber: integer("class_number").notNull(),
    title: text("title").notNull(),
    classDate: text("class_date").notNull(),
    description: text("description").notNull().default(""),
    // Own copy — may diverge from the source video's title/duration after creation.
    youtubeVideoId: text("youtube_video_id").notNull(),
    durationMinutes: integer("duration_minutes").notNull(),
    displayOrder: integer("display_order").notNull(),
    statusCode: text("status_code")
      .notNull()
      .default("DRAFT")
      .references(() => contentStatuses.code, { onDelete: "restrict" }),
    // Provenance only — "this class was generated from video X". Not the
    // content source of truth at read time (see youtubeVideoId above).
    sourceVideoId: text("source_video_id").references(() => videos.id, { onDelete: "set null" }),
    ...timestampColumns(),
    createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
    modifiedBy: text("modified_by").references(() => users.id, { onDelete: "set null" }),
    ...softDeleteColumn(),
  },
  (table) => [
    index("classes_course_id_idx").on(table.courseId),
    index("classes_status_code_idx").on(table.statusCode),
    index("classes_source_video_id_idx").on(table.sourceVideoId),
    index("classes_course_id_display_order_idx").on(table.courseId, table.displayOrder),
    check("classes_class_number_check", sql`${table.classNumber} > 0`),
    check("classes_display_order_check", sql`${table.displayOrder} > 0`),
    check("classes_duration_minutes_check", sql`${table.durationMinutes} BETWEEN 5 AND 240`),
  ]
);

export type Class = typeof classes.$inferSelect;
export type NewClass = typeof classes.$inferInsert;
