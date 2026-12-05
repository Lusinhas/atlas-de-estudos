import type { SavedAsset, SavedPacket } from "../packet";
import { storedMediaPaths } from "../packet/media";

export function database() {
  const request = indexedDB.open("atlas-leituras", 1);
  request.onupgradeneeded = () => {
    const db = request.result;
    db.createObjectStore("packets", { keyPath: "id" });
    db.createObjectStore("media", { keyPath: ["lesson", "url"] });
  };

  return read(request);
}

function read<Result>(request: IDBRequest<Result>) {
  return new Promise<Result>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function localPackets(): Promise<SavedPacket[]> {
  const db = await database();

  try {
    return await read(db.transaction("packets").objectStore("packets").getAll());
  } finally {
    db.close();
  }
}

export async function localPacket(id: string): Promise<SavedPacket | undefined> {
  const db = await database();

  try {
    return await read(db.transaction("packets").objectStore("packets").get(id));
  } finally {
    db.close();
  }
}

export async function savedMedia(
  lesson: string,
  url: string,
): Promise<SavedAsset | undefined> {
  const db = await database();

  try {
    const store = db.transaction("media").objectStore("media");
    const candidates = [...storedMediaPaths(url)].map((path) =>
      read<SavedAsset | undefined>(store.get([lesson, path])),
    );

    return (await Promise.all(candidates)).find(Boolean);
  } finally {
    db.close();
  }
}
