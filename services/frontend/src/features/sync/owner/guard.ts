import { studentId } from "~/features/identity/session/scope";
import { readerPath } from "~/features/sync/worker/policy";
import { dropLibraries, dropReader } from "./purge";
import { markPurge, ownerKey, purgePending, readOwner, writeOwner } from "./record";

let pending: Promise<void> = Promise.resolve();

export function guardOffline(restricted: boolean) {
  if (location.pathname === readerPath) {
    return;
  }

  const check = () => void settle(studentId() ?? "", restricted);

  check();
  window.addEventListener("atlas-session", check);
  watchOwner();
}

export function settle(current: string, restricted: boolean) {
  const previous = readOwner();
  const changed = !!previous && previous !== current;
  const leaving = changed || (restricted && !current) || purgePending();

  writeOwner(current);

  if (leaving) {
    markPurge(true);
  }

  pending = pending.then(() => clean(current, previous, leaving));

  return pending;
}

export function offlineSettled() {
  return pending;
}

export function watchOwner() {
  window.addEventListener("storage", (event) => {
    const account = studentId();

    if (event.key === ownerKey && account && event.newValue !== account) {
      document.documentElement.hidden = true;
      location.reload();
    }
  });
}

async function clean(current: string, previous: string | undefined, leaving: boolean) {
  try {
    await Promise.all([
      dropLibraries(current, previous),
      leaving ? dropReader().then(() => markPurge(false)) : undefined,
    ]);
  } catch {
    return;
  }
}
