import { studentId } from "~/features/identity/session/scope";

export function read<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export function openStore(
  name: string,
  version?: number,
  upgrade?: (db: IDBDatabase) => void,
): Promise<IDBDatabase> {
  const request = indexedDB.open(name, version);
  request.onupgradeneeded = () => {
    if (upgrade) {
      upgrade(request.result);
    } else {
      request.transaction?.abort();
    }
  };

  return read(request);
}

export async function existing(name: string, anyone = false) {
  if (studentId() && !anyone) {
    return undefined;
  }

  if (indexedDB.databases) {
    const databases = await indexedDB.databases();

    if (!databases.some((item) => item.name === name)) {
      return undefined;
    }
  }

  try {
    return await openStore(name);
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      return undefined;
    }

    throw error;
  }
}

export async function transaction<T>(
  db: IDBDatabase,
  stores: string[],
  write: boolean,
  operation: (tx: IDBTransaction) => Promise<T>,
) {
  const tx = db.transaction(stores, write ? "readwrite" : "readonly");
  const done = new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error ?? new Error("Gravação interrompida."));
    tx.onerror = () => reject(tx.error);
  });

  try {
    const [result] = await Promise.all([operation(tx), done]);
    return result;
  } catch (error) {
    try {
      tx.abort();
    } catch {}

    throw error;
  }
}
