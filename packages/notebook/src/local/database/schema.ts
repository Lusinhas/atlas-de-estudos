import type { VaultCollection } from "@atlas/core";
import type { DBSchema, IDBPDatabase } from "idb";

export interface EntryInput {
  collection: VaultCollection;
  recordId: string;
  value: unknown;
}

interface StampedEntry extends EntryInput {
  updatedAt: string;
}

export interface NotebookEntry extends StampedEntry {
  revision?: string;
}

export interface RecordRow extends StampedEntry {
  version: number;
  dirty: boolean;
  deletedAt: string | null;
  deviceId: string;
}

export interface Profile {
  id: string;
  name: string;
  platform: string;
}

export interface Vault {
  vaultId: string;
  phrase: string;
  createdAt: string;
}

export interface Checkpoint {
  cursor: string | null;
  lastSyncAt: string | null;
}

export interface NotebookSchema extends DBSchema {
  archives: {
    key: [string, VaultCollection, string];
    value: RecordRow & { owner: string };
    indexes: { owner: string };
  };
  records: {
    key: [VaultCollection, string];
    value: RecordRow;
    indexes: { "by-collection": VaultCollection };
  };
  meta: { key: string; value: { key: string; value: unknown } };
}

export type Database = IDBPDatabase<NotebookSchema>;
