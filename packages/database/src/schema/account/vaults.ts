import { index, integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const vaults = sqliteTable("vaults", {
  id: text("id").primaryKey(),
  authHash: text("auth_hash").notNull(),
  createdAt: text("created_at").notNull(),
  lastSeenAt: text("last_seen_at").notNull(),
  deletedAt: text("deleted_at"),
});

export const vaultDevices = sqliteTable(
  "vault_devices",
  {
    vaultId: text("vault_id").notNull(),
    deviceId: text("device_id").notNull(),
    name: text("name").notNull(),
    platform: text("platform"),
    lastSeenAt: text("last_seen_at").notNull(),
    createdAt: text("created_at").notNull(),
  },
  (table) => [
    index("vault_devices_last_seen_idx").on(table.vaultId, table.lastSeenAt),
    primaryKey({ columns: [table.vaultId, table.deviceId] }),
  ],
);

export const vaultRecords = sqliteTable(
  "vault_records",
  {
    vaultId: text("vault_id").notNull(),
    collection: text("collection").notNull(),
    recordId: text("record_id").notNull(),
    ciphertext: text("ciphertext").notNull(),
    iv: text("iv").notNull(),
    version: integer("version").notNull(),
    updatedAt: text("updated_at").notNull(),
    deletedAt: text("deleted_at"),
    deviceId: text("device_id").notNull(),
    serverUpdatedAt: text("server_updated_at").notNull(),
  },
  (table) => [
    index("vault_records_cursor_idx").on(
      table.vaultId,
      table.serverUpdatedAt,
      table.recordId,
      table.collection,
    ),
    primaryKey({ columns: [table.vaultId, table.collection, table.recordId] }),
  ],
);
