import {
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

export const institutions = sqliteTable(
  "institutions",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    shortName: text("short_name").notNull(),
    createdAt: text("created_at").notNull(),
  },
  (table) => [uniqueIndex("institutions_slug_unique").on(table.slug)],
);

export const subjects = sqliteTable(
  "subjects",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    area: text("area").notNull(),
    parentId: text("parent_id"),
    position: integer("position").notNull().default(0),
    createdAt: text("created_at").notNull(),
  },
  (table) => [
    uniqueIndex("subjects_slug_unique").on(table.slug),
    index("subjects_area_idx").on(table.area),
    index("subjects_parent_idx").on(table.parentId),
  ],
);
