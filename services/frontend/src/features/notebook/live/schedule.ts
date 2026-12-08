import type { SyncState } from "~/features/notebook/database";
import { read } from "~/features/notebook/database";
import { account, database } from "~/features/notebook/profile";
import { Exchange, type Phase, RemoteError, setStatus } from "~/features/notebook/sync";

const codes: Record<string, Phase> = {
  SESSION_REQUIRED: "expired",
  NOTEBOOK_FULL: "full",
};

let timer: ReturnType<typeof setTimeout> | undefined;
let running = false;
let again = false;

export function plan(delay: number) {
  clearTimeout(timer);
  timer = setTimeout(() => void run(), delay);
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
    const changed = await locked(async () => new Exchange(await database()).run());

    setStatus({ phase: "synced", lastSyncAt: new Date().toISOString() });

    if (changed) {
      window.dispatchEvent(new Event("atlas-notebook"));
    }
  } catch (error) {
    setStatus({ phase: phase(error) });
  }
}

function phase(error: unknown) {
  if (error instanceof RemoteError) {
    return codes[error.code ?? ""] ?? (error.status === 401 ? "expired" : "failed");
  }

  return error instanceof TypeError || !navigator.onLine ? "offline" : "failed";
}

function locked<T>(operation: () => Promise<T>) {
  const name = `atlas-notebook-sync-${account()}`;

  return navigator.locks ? navigator.locks.request(name, operation) : operation();
}
