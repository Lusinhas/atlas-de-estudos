import { recoverOfflineLibrary } from "../migration";

const name = "atlas-leituras-offline";
let pending: Promise<IDBDatabase> | undefined;

export function openLibrary() {
  if (!pending) {
    pending = ready().catch((error) => {
      pending = undefined;
      throw error;
    });
  }

  return pending;
}

async function ready() {
  const db = await connect();
  await recoverOfflineLibrary(db).catch(() => undefined);
  return db;
}

function connect(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(name, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      db.createObjectStore("items", { keyPath: "id" });
      db.createObjectStore("packets");
      db.createObjectStore("figures");
    };
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => {
        db.close();
        pending = undefined;
      };
      resolve(db);
    };
  });
}

export function answer<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export function committed(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error ?? new Error("A gravação foi interrompida."));
  });
}
