export const ownerKey = "atlas-offline-owner";
const purgeKey = "atlas-offline-purge";

let memory: string | undefined;
let purging = false;

export function readOwner() {
  try {
    return localStorage.getItem(ownerKey) ?? memory;
  } catch {
    return memory;
  }
}

export function writeOwner(owner: string) {
  memory = owner;

  try {
    localStorage.setItem(ownerKey, owner);
  } catch {
    return;
  }
}

export function purgePending() {
  try {
    return localStorage.getItem(purgeKey) !== null || purging;
  } catch {
    return purging;
  }
}

export function markPurge(pending: boolean) {
  purging = pending;

  try {
    if (pending) {
      localStorage.setItem(purgeKey, "1");
    } else {
      localStorage.removeItem(purgeKey);
    }
  } catch {
    return;
  }
}
