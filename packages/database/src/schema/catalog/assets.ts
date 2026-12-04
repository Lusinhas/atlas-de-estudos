import { sql } from "drizzle-orm";
import {
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

export const assets = sqliteTable(
  "assets",
  {
    id: text("id").primaryKey(),
    key: text("key").notNull(),
    sourcePath: text("source_path"),
    bucket: text("bucket").notNull(),
    mime: text("mime").notNull(),
    width: integer("width"),
    height: integer("height"),
    bytes: integer("bytes").notNull().default(0),
    alt: text("alt").notNull().default(""),
    caption: text("caption"),
    credit: text("credit"),
    blurhash: text("blurhash"),
    createdAt: text("created_at").notNull(),
    objectKey: text("object_key"),
  },
  (table) => [
    uniqueIndex("assets_key_unique").on(table.key),
    uniqueIndex("assets_source_path_unique").on(table.sourcePath),
  ],
);

export const assetGenerations = sqliteTable(
  "asset_generations",
  {
    sequence: integer("sequence").primaryKey(),
    key: text("key").notNull(),
    location: text("location").notNull().unique(),
    retired: text("retired"),
    assetId: text("asset_id").notNull(),
    cleaners: integer("cleaners").notNull().default(0),
  },
  (row) => [
    index("asset_generations_key_idx").on(row.key, sql`"sequence" DESC`),
    index("asset_generations_retired_idx")
      .on(row.assetId)
      .where(sql`"retired" IS NOT NULL`),
  ],
);
