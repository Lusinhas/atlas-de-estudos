import { useSyncExternalStore } from "react";

type Connection = EventTarget & { saveData?: boolean; effectiveType?: string };

function connection() {
  return (navigator as Navigator & { connection?: Connection }).connection;
}

function available() {
  const network = connection();

  return (
    !network?.saveData && !["slow-2g", "2g"].includes(network?.effectiveType ?? "")
  );
}

function subscribe(refresh: () => void) {
  const network = connection();
  network?.addEventListener("change", refresh);

  return () => network?.removeEventListener("change", refresh);
}

export function usePrefetch() {
  return useSyncExternalStore(subscribe, available, () => false);
}
