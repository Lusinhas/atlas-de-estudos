import type { VaultDeviceDto } from "@atlas/core";
import type { LocalNotebook, NotebookEntry } from "../../../local";

export interface VaultView {
  owner?: string | null;
  vaultId: string | null;
  deviceId: string | null;
  lastSyncAt: string | null;
  devices: VaultDeviceDto[];
  localNotebooks: LocalNotebook[];
  status: string;
}

class Snapshot<T> {
  private value: T;
  private listeners = new Set<() => void>();

  constructor(private readonly initial: T) {
    this.value = initial;
  }

  read = () => this.value;
  server = () => this.initial;

  listen = (listener: () => void) => {
    this.listeners.add(listener);

    return () => {
      this.listeners.delete(listener);
    };
  };

  update(value: T) {
    this.value = value;
    this.notify();
  }

  static commit<A, B>(
    left: Snapshot<A>,
    nextLeft: A,
    right: Snapshot<B>,
    nextRight: B,
  ) {
    left.value = nextLeft;
    right.value = nextRight;
    left.notify();
    right.notify();
  }

  private notify() {
    for (const listener of this.listeners) {
      listener();
    }
  }
}

export const changes = new EventTarget();
export const notebook = new Snapshot<readonly NotebookEntry[]>([]);
export const vault = new Snapshot<VaultView>({
  vaultId: null,
  deviceId: null,
  lastSyncAt: null,
  devices: [],
  localNotebooks: [],
  status: "Sincronização desativada",
});

export function display(update: Partial<VaultView>) {
  vault.update({ ...vault.read(), ...update });
}

export function displayFor(vaultId: string, update: Partial<VaultView>) {
  if (vault.read().vaultId === vaultId) {
    display(update);
  }
}

export function publish(entries: readonly NotebookEntry[], update: Partial<VaultView>) {
  Snapshot.commit(notebook, entries, vault, { ...vault.read(), ...update });
}

export function failure(error: unknown) {
  const message = error instanceof Error ? error.message : "Falha na sincronização.";

  display({ status: message });
}

export function changed(kind: "edit" | "sync" | "link") {
  changes.dispatchEvent(new Event(kind));
}
