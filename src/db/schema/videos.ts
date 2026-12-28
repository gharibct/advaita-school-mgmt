import { sql } from "drizzle-orm";
import { check, index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import { idColumn, softDeleteColumn, timestampColumns } from "./_helpers";
import { users } from "./users";

/**
 * Reusable library of source YouTube videos that classes can be generated
 * from ("Create Course from Videos"). A master/library table, not a lookup.
 */
export const videos = sqliteTable(
  "videos",
  {
    id: idColumn(),
    title: text("title").notNull(),
    youtubeVideoId: text("youtube_video_id").notNull(),
    thumbnailUrl: text("thumbnail_url"),
    durationMinutes: integer("duration_minutes").notNull(),
    originalClassDate: text("original_class_date").notNull(),
    description: text("description").notNull().default(""),
    // Cached counter, deliberately denormalized for read performance on the
    // video-library list — see docs/database-design.md §7.8.
    usageCount: integer("usage_count").notNull().default(0),
    isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
    ...timestampColumns(),
    createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
    modifiedBy: text("modified_by").references(() => users.id, { onDelete: "set null" }),
    ...softDeleteColumn(),
  },
  (table) => [
    // Recommended addition beyond the prototype's enforced rules — see docs/database-design.md §12.
    uniqueIndex("videos_youtube_video_id_unique").on(table.youtubeVideoId),
    index("videos_is_active_idx").on(table.isActive),
    index("videos_title_idx").on(table.title),
    check("videos_duration_minutes_check", sql`${table.durationMinutes} BETWEEN 5 AND 240`),
    check("videos_usage_count_check", sql`${table.usageCount} >= 0`),
  ]
);

export type Video = typeof videos.$inferSelect;
export type NewVideo = typeof videos.$inferInsert;
