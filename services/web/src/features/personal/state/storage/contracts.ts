export type Collection =
  | "note"
  | "progress"
  | "answer"
  | "essay"
  | "bookmark"
  | "training"
  | "setting";

export type Entry = {
  owner: string;
  collection: string;
  recordId: string;
  value: unknown;
  updatedAt: string;
  deletedAt: string | null;
  deviceId: string;
  version: number;
  pending: boolean;
  editId?: string;
  remoteVersion?: number;
};

export type Device = { id: string; name: string; platform: string };

export type Profile = {
  vaultId: string;
  phrase: string;
  device: Device;
  cursor: string | null;
  lastSyncAt?: string;
};

export type LegacyNotebook = {
  owner: string | undefined;
  entries: Entry[];
};

export function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function orderEntries(left: Entry, right: Entry) {
  return right.updatedAt.localeCompare(left.updatedAt);
}
