import {
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

export const lessons = sqliteTable(
  "lessons",
  {
    id: text("id").primaryKey(),
    sourceKey: text("source_key"),
    kind: text("kind").notNull().default("base"),
    moduleId: text("module_id").notNull(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    subtitle: text("subtitle"),
    content: text("content").notNull(),
    searchText: text("search_text").notNull().default(""),
    coverAssetId: text("cover_asset_id"),
    readingMinutes: integer("reading_minutes").notNull().default(0),
    publishedAt: text("published_at"),
    position: integer("position").notNull().default(0),
    createdAt: text("created_at").notNull(),
  },
  (table) => [
    uniqueIndex("lessons_source_key_unique").on(table.sourceKey),
    uniqueIndex("lessons_slug_unique").on(table.slug),
    index("lessons_catalog_idx").on(
      table.moduleId,
      table.position,
      table.id,
      table.publishedAt,
      table.kind,
    ),
    index("lessons_module_position_idx").on(table.moduleId, table.position),
    index("lessons_kind_idx").on(table.kind),
    index("lessons_published_idx").on(table.publishedAt),
  ],
);

export const lessonStudies = sqliteTable("lesson_studies", {
  sourceKey: text("source_key").primaryKey(),
  document: text("document").notNull(),
});

export const courseStudyOrders = sqliteTable("course_study_orders", {
  courseSlug: text("course_slug").primaryKey(),
  lessons: text("lessons").notNull(),
});
