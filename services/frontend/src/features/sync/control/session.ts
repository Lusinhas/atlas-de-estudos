import { reloadSession } from "~/features/identity/access";
import { RemoteError } from "~/features/sync/client";
import type { SyncState } from "~/features/sync/database";
import { read } from "~/features/sync/database";
import { database } from "~/features/sync/profile";
import { type Phase, setStatus } from "~/features/sync/status";

const codes: Record<string, Phase> = {
  SESSION_REQUIRED: "expired",
  NOTEBOOK_FULL: "full",
  PAYLOAD_TOO_LARGE: "large",
};

export function accountChanged() {
  setStatus({ phase: "expired" });
  reloadSession();
}

export async function restore() {
  const db = await database();
  const row = await read(db.transaction("meta").objectStore("meta").get("sync"));
  const sync: SyncState | undefined = row?.value;

  if (sync?.lastSyncAt) {
    setStatus({ lastSyncAt: sync.lastSyncAt });
  }
}

export function syncLock<T>(owner: string, operation: () => Promise<T>) {
  const name = `atlas-notebook-sync-${owner}`;

  return navigator.locks ? navigator.locks.request(name, operation) : operation();
}

export function phaseOf(error: unknown): Phase {
  if (error instanceof RemoteError) {
    return codes[error.code ?? ""] ?? (error.status === 401 ? "expired" : "failed");
  }

  return error instanceof TypeError || !navigator.onLine ? "offline" : "failed";
}
