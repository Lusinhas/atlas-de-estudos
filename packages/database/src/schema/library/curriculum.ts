import {
  index,
  integer,
  primaryKey,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

export const courses = sqliteTable(
  "courses",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    area: text("area").notNull(),
    description: text("description").notNull().default(""),
    coverAssetId: text("cover_asset_id"),
    level: text("level").notNull().default("livre"),
    position: integer("position").notNull().default(0),
    createdAt: text("created_at").notNull(),
  },
  (table) => [uniqueIndex("courses_slug_unique").on(table.slug)],
);

export const modules = sqliteTable(
  "modules",
  {
    id: text("id").primaryKey(),
    courseId: text("course_id").notNull(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    position: integer("position").notNull().default(0),
    createdAt: text("created_at").notNull(),
  },
  (table) => [uniqueIndex("modules_course_slug_uq").on(table.courseId, table.slug)],
);

export const courseLessons = sqliteTable(
  "course_lessons",
  {
    courseId: text("course_id").notNull(),
    lessonId: text("lesson_id").notNull(),
    position: integer("position").notNull().default(0),
  },
  (table) => [
    index("course_lessons_course_position_idx").on(table.courseId, table.position),
    primaryKey({ columns: [table.courseId, table.lessonId] }),
  ],
);
