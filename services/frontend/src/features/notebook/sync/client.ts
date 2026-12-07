import type { Entry, Fields } from "~/features/notebook/database";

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

let client = "";

export function clientId() {
  client ||= crypto.randomUUID();

  return client;
}

export class RemoteError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly code?: string,
  ) {
    super(message);
  }
}

export function pull(cursor: string) {
  const query = new URLSearchParams({ limit: "100" });

  if (cursor) {
    query.set("cursor", cursor);
  }

  return request<Page>(`changes?${query}`, "GET");
}

export function push(rows: Entry[]) {
  const query = new URLSearchParams({ client: clientId() });

  return request<Receipt>(`changes?${query}`, "POST", {
    records: rows.map(outgoing),
  });
}

export function erase() {
  return request<unknown>(`?${new URLSearchParams({ client: clientId() })}`, "DELETE");
}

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

function outgoing(row: Entry) {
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

function iso(value: number) {
  return new Date(value < 1e12 ? value * 1000 : value).toISOString();
}

async function request<T>(path: string, method: string, body?: unknown) {
  const separator = !path || path.startsWith("?") ? "" : "/";
  const response = await fetch(`/api/notebook${separator}${path}`, {
    method,
    credentials: "same-origin",
    mode: "same-origin",
    redirect: "error",
    cache: "no-store",
    referrerPolicy: "no-referrer",
    headers: { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const result = await response.json().catch(() => null);

  if (!response.ok) {
    const error = result?.error;

    throw new RemoteError(
      response.status,
      error?.message ?? "Não foi possível sincronizar o caderno.",
      error?.code,
    );
  }

  return result as T;
}
