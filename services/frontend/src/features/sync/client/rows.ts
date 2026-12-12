import type { Entry, Fields } from "~/features/sync/database";

export interface Payload {
  value?: Fields;
  updatedAt?: string;
  deviceId?: string;
  deletedAt?: string | null;
}

export interface Remote {
  id: string;
  collection: string;
  payload: Payload | null;
  version: number;
  updatedAt: string | number;
  deleted: boolean;
}

export interface Page {
  records: Remote[];
  nextCursor: string | null;
  hasMore: boolean;
}

export interface Receipt {
  applied: { id: string; version: number }[];
  conflicts: Remote[];
}

const recordLimit = 65_536;

export function remoteId(row: Pick<Entry, "collection" | "recordId">) {
  return `${row.collection}:${row.recordId}`;
}

export function incoming(row: Remote): Entry {
  const payload = row.payload ?? {};
  const stamp = typeof row.updatedAt === "number" ? iso(row.updatedAt) : row.updatedAt;
  const prefix = `${row.collection}:`;

  return {
    collection: row.collection,
    recordId: row.id.startsWith(prefix) ? row.id.slice(prefix.length) : row.id,
    value: payload.value ?? {},
    deviceId: payload.deviceId ?? "",
    updatedAt: payload.updatedAt ?? stamp,
    deletedAt: row.deleted ? (payload.deletedAt ?? stamp) : null,
    version: row.version,
    dirty: false,
  };
}

export function outgoing(row: Entry) {
  const { value, updatedAt, deviceId, deletedAt } = row;
  const payload: Payload | null = deletedAt ? null : { value, updatedAt, deviceId };

  return {
    id: remoteId(row),
    collection: row.collection,
    payload,
    baseVersion: row.baseVersion ?? Math.max(0, row.version - 1),
    deleted: !!deletedAt,
  };
}

export function fitsAccount(row: Entry) {
  const { payload } = outgoing(row);

  if (!payload) {
    return true;
  }

  return new TextEncoder().encode(JSON.stringify(payload)).length <= recordLimit;
}

function iso(value: number) {
  return new Date(value < 1e12 ? value * 1000 : value).toISOString();
}
