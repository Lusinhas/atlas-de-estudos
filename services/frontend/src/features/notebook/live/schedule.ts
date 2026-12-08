import { reloadSession } from "~/features/identity/access";
import type { SyncState } from "~/features/notebook/database";
import { read } from "~/features/notebook/database";
import { account, database } from "~/features/notebook/profile";
import {
  Exchange,
  Interrupted,
  isOwnerMismatch,
  type Phase,
  RemoteError,
  setStatus,
} from "~/features/notebook/sync";

const codes: Record<string, Phase> = {
  SESSION_REQUIRED: "expired",
  NOTEBOOK_FULL: "full",
  PAYLOAD_TOO_LARGE: "large",
};

let timer: ReturnType<typeof setTimeout> | undefined;
let running = false;
let again = false;

export function plan(delay: number) {
  clearTimeout(timer);
  timer = setTimeout(() => void run(), delay);
}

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

async function run() {
  if (running) {
    again = true;
    return;
  }

  running = true;

  try {
    await exchange();
  } finally {
    running = false;

    if (again) {
      again = false;
      plan(0);
    }
  }
}

async function exchange() {
  if (!navigator.onLine) {
    setStatus({ phase: "offline" });
    return;
  }

  setStatus({ phase: "syncing" });

  try {
    const { changed, notice, blocked } = await synchronize();
    const lastSyncAt = new Date().toISOString();
    const phase = blocked ? "large" : "synced";

    setStatus(notice ? { phase, lastSyncAt, notice } : { phase, lastSyncAt });

    if (changed) {
      window.dispatchEvent(new Event("atlas-notebook"));
    }
  } catch (error) {
    if (isOwnerMismatch(error)) {
      accountChanged();
      return;
    }

    if (error instanceof Interrupted) {
      again = true;
      return;
    }

    setStatus({ phase: phase(error) });
  }
}

function synchronize() {
  const owner = account() ?? "";

  return syncLock(owner, async () => {
    const exchange = new Exchange(await database(), owner);
    const changed = await exchange.run();

    return { changed, notice: exchange.notice, blocked: exchange.blocked.size };
  });
}

function phase(error: unknown) {
  if (error instanceof RemoteError) {
    return codes[error.code ?? ""] ?? (error.status === 401 ? "expired" : "failed");
  }

  return error instanceof TypeError || !navigator.onLine ? "offline" : "failed";
}

export function syncLock<T>(owner: string, operation: () => Promise<T>) {
  const name = `atlas-notebook-sync-${owner}`;

  return navigator.locks ? navigator.locks.request(name, operation) : operation();
}
