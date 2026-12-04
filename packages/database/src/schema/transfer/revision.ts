import { sql } from "drizzle-orm";
import { check, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const exportRevision = sqliteTable(
  "export_revision",
  {
    id: integer("id").primaryKey(),
    generation: text("generation").notNull(),
    version: integer("version").notNull(),
  },
  (row) => [check("export_revision_singleton", sql`${row.id} = 1`)],
);
