import type { VaultCollection } from "@atlas/core";
import {
  create,
  destroy,
  disconnect,
  join,
  mountNotebook,
  notebook,
  phrase,
  rename,
  revoke,
  sync,
  vault,
} from "@atlas/notebook";
import { useEffect, useSyncExternalStore } from "react";

export function useNotebook() {
  return useSyncExternalStore(notebook.listen, notebook.read, notebook.server);
}

export function useVault() {
  const snapshot = useSyncExternalStore(vault.listen, vault.read, vault.server);

  return {
    ...snapshot,
    create,
    join,
    sync,
    phrase,
    rename,
    revoke,
    disconnect,
    destroy,
  };
}

export function useRecord(collection: VaultCollection, id: string) {
  const entries = useNotebook();

  return entries.find(
    (entry) => entry.collection === collection && entry.recordId === id,
  );
}

export function NotebookRuntime() {
  useEffect(() => {
    let stop: (() => void) | undefined;

    function start() {
      try {
        stop = mountNotebook();
        window.removeEventListener("online", start);
      } catch {
        window.addEventListener("online", start);
      }
    }

    start();

    return () => {
      window.removeEventListener("online", start);
      stop?.();
    };
  }, []);

  return null;
}
