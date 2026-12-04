import {
  create,
  destroy,
  disconnect,
  join,
  notebook,
  phrase,
  rename,
  revoke,
  sync,
  vault,
} from "@atlas/notebook";
import { useSyncExternalStore } from "react";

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
