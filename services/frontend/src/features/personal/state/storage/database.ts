export const personalDatabase = "atlas-caderno";
let opening: Promise<IDBDatabase> | undefined;

export function database() {
  opening ??= openDatabase().catch((error: unknown) => {
    opening = undefined;
    throw error;
  });

  return opening;
}

function openDatabase() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(personalDatabase, 1);

    request.onupgradeneeded = () => {
      const records = request.result.createObjectStore("records", {
        keyPath: ["owner", "collection", "recordId"],
      });
      records.createIndex("owner", "owner");
      request.result.createObjectStore("meta");
    };

    request.onsuccess = () => {
      const result = request.result;

      result.onversionchange = () => {
        result.close();
        opening = undefined;
      };
      resolve(result);
    };

    request.onerror = () => reject(request.error);
  });
}

export function read<T>(request: IDBRequest<T>) {
  return new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export function committed(transaction: IDBTransaction) {
  return new Promise<void>((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () =>
      reject(transaction.error ?? new Error("Gravação interrompida."));
  });
}

export function publish() {
  window.dispatchEvent(new Event("atlas:private-change"));

  if (typeof BroadcastChannel !== "undefined") {
    const channel = new BroadcastChannel("atlas:private-change");
    channel.postMessage(null);
    channel.close();
  }
}

export function subscribe(callback: () => void) {
  window.addEventListener("atlas:private-change", callback);
  const channel =
    typeof BroadcastChannel === "undefined"
      ? undefined
      : new BroadcastChannel("atlas:private-change");
  channel?.addEventListener("message", callback);

  return () => {
    window.removeEventListener("atlas:private-change", callback);
    channel?.close();
  };
}
