import { sql } from "drizzle-orm";
import {
  check,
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
    index("assets_object_key_idx")
      .on(table.objectKey)
      .where(sql`"object_key" IS NOT NULL`),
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
    cleanupAt: integer("cleanup_at").notNull().default(0),
    cleanupUncertain: integer("cleanup_uncertain").notNull().default(0),
  },
  (row) => [
    index("asset_generations_key_idx").on(row.key, sql`"sequence" DESC`),
    index("asset_generations_asset_idx").on(row.assetId),
    index("asset_generations_retired_idx")
      .on(row.assetId)
      .where(sql`"retired" IS NOT NULL`),
    index("asset_generations_cleanup_idx")
      .on(row.cleanupAt, row.sequence)
      .where(sql`"retired" IS NOT NULL`),
  ],
);

export const assetUploads = sqliteTable(
  "asset_uploads",
  {
    location: text("location").primaryKey(),
    key: text("key").notNull(),
    abandoned: integer("abandoned").notNull().default(0),
    nextCheckAt: integer("next_check_at").notNull(),
  },
  (row) => [index("asset_uploads_check_idx").on(row.nextCheckAt, row.location)],
);

export const assetCatalogRevision = sqliteTable(
  "asset_catalog_revision",
  {
    id: integer("id").primaryKey(),
    version: integer("version").notNull().default(0),
  },
  (row) => [check("asset_catalog_revision_singleton", sql`${row.id} = 1`)],
);
