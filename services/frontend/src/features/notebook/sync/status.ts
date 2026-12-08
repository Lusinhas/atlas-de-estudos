import { useSyncExternalStore } from "react";
import { describe } from "~/features/notebook/live/label";
import { announceSync } from "~/ui/header";

export type Phase =
  | "waiting"
  | "syncing"
  | "synced"
  | "offline"
  | "failed"
  | "expired"
  | "full"
  | "large";

export interface Status {
  phase: Phase;
  live: boolean;
  slow?: boolean;
  lastSyncAt?: string;
  notice?: string;
}

const patience = 800;
const listeners = new Set<() => void>();
const initial: Status = { phase: "waiting", live: false };
let current = initial;
let wait: ReturnType<typeof setTimeout> | undefined;

export function readStatus() {
  return current;
}

export function setStatus(next: Partial<Status>) {
  current = pace({ ...current, ...next });

  for (const listener of listeners) {
    listener();
  }

  announce(current);
}

export function useSyncStatus() {
  return useSyncExternalStore(watchStatus, readStatus, () => initial);
}

export function watchStatus(listener: () => void) {
  listeners.add(listener);

  return () => listeners.delete(listener);
}

function pace(status: Status): Status {
  if (status.phase === "syncing" && !status.live) {
    wait ??= setTimeout(() => setStatus({ slow: true }), patience);
    return status;
  }

  clearTimeout(wait);
  wait = undefined;

  return { ...status, slow: false };
}

function announce(status: Status) {
  const { label, attention } = describe(status);

  if (typeof window !== "undefined") {
    announceSync({ tone: attention ? "attention" : "calm", label });
  }
}
