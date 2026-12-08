export const ownerKey = "atlas-offline-owner";

let memory: string | undefined;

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
