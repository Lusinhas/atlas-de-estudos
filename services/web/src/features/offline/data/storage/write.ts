import type { SavedAsset, SavedPacket } from "../packet";
import { database } from "./database";

export function writePacket(value: SavedPacket, media: SavedAsset[]) {
  return change(value.id, (packets, files) => {
    packets.put(value);
    for (const asset of media) {
      files.put(asset);
    }
  });
}

export function removePacket(id: string) {
  return change(id, (packets) => packets.delete(id));
}

async function change(
  id: string,
  apply: (packets: IDBObjectStore, media: IDBObjectStore) => void,
) {
  const db = await database();

  try {
    const tx = db.transaction(["packets", "media"], "readwrite");
    const done = new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onabort = () =>
        reject(tx.error ?? new Error("O armazenamento foi interrompido."));
    });
    const packets = tx.objectStore("packets");
    const media = tx.objectStore("media");
    const previous = packets.get(id);

    previous.onsuccess = () => {
      try {
        const stored: SavedPacket | undefined = previous.result;
        for (const { url } of stored?.assets ?? []) {
          media.delete([id, url]);
        }
        apply(packets, media);
      } catch {
        tx.abort();
      }
    };

    await done;
  } finally {
    db.close();
  }
}
