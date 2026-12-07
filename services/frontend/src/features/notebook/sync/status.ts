import { useSyncExternalStore } from "react";

export type Phase =
  | "waiting"
  | "syncing"
  | "synced"
  | "offline"
  | "failed"
  | "expired"
  | "full";

export interface Status {
  phase: Phase;
  live: boolean;
  lastSyncAt?: string;
}

const listeners = new Set<() => void>();
const initial: Status = { phase: "waiting", live: false };
let current = initial;

export function readStatus() {
  return current;
}

export function setStatus(next: Partial<Status>) {
  current = { ...current, ...next };

  for (const listener of listeners) {
    listener();
  }
}

export function useSyncStatus() {
  return useSyncExternalStore(watchStatus, readStatus, () => initial);
}

export function watchStatus(listener: () => void) {
  listeners.add(listener);

  return () => listeners.delete(listener);
}
