import type { Entry } from "~/features/sync/database";
import { RemoteError } from "./errors";
import { outgoing, type Page, type Receipt } from "./rows";

const ownerHeader = "x-atlas-student";
const fallback = "Não foi possível sincronizar o caderno.";

let client = "";

export function clientId() {
  client ||= crypto.randomUUID();

  return client;
}

export function pull(cursor: string, owner: string) {
  const query = new URLSearchParams({ limit: "100" });

  if (cursor) {
    query.set("cursor", cursor);
  }

  return request<Page>(`changes?${query}`, "GET", owner);
}

export function push(rows: Entry[], owner: string) {
  const query = new URLSearchParams({ client: clientId() });

  return request<Receipt>(`changes?${query}`, "POST", owner, {
    records: rows.map(outgoing),
  });
}

export function erase(owner: string) {
  const query = new URLSearchParams({ client: clientId() });

  return request<unknown>(`?${query}`, "DELETE", owner);
}

async function request<T>(path: string, method: string, owner: string, body?: unknown) {
  const separator = !path || path.startsWith("?") ? "" : "/";
  const response = await fetch(`/api/notebook${separator}${path}`, {
    method,
    credentials: "same-origin",
    mode: "same-origin",
    redirect: "error",
    cache: "no-store",
    referrerPolicy: "no-referrer",
    headers: { "content-type": "application/json", [ownerHeader]: owner },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const result = await response.json().catch(() => null);

  if (!response.ok) {
    const error = result?.error;

    throw new RemoteError(response.status, error?.message ?? fallback, error?.code);
  }

  return result as T;
}
