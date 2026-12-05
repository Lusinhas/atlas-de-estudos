import { existing, read, transaction } from "~/features/notebook/local/database";
import type { Packet } from "./types";
import { media } from "./types";

export async function importOld(
  already: Set<IDBValidKey>,
  save: (packet: Packet, images: Map<string, Blob>, savedAt: string) => Promise<void>,
) {
  const db = await existing("atlas-leituras");

  if (!db) {
    return;
  }

  try {
    const keys = await read(
      db.transaction("packets").objectStore("packets").getAllKeys(),
    );

    for (const key of keys) {
      if (already.has(key) || localStorage.getItem(`atlas-download-removed:${key}`)) {
        continue;
      }

      const row = await read(db.transaction("packets").objectStore("packets").get(key));

      if (!row) {
        continue;
      }

      const packet: Packet = { lesson: row.detail, questions: row.questions };

      if (packet.lesson?.lesson?.id !== row.id || packet.questions?.length !== 5) {
        continue;
      }

      const assets = media(packet);
      const images = await transaction(db, ["media"], false, async (tx) => {
        const map = new Map<string, Blob>();

        for (const asset of assets) {
          const value = await read(tx.objectStore("media").get([row.id, asset.url]));

          if (value?.body instanceof Blob) {
            map.set(asset.id, value.body);
          }
        }

        return map;
      });

      if (
        images.size === assets.length &&
        (row.assets ?? []).every((a: { url: string }) =>
          assets.some((b) => b.url === a.url),
        )
      ) {
        await save(packet, images, row.savedAt);
      }
    }
  } finally {
    db.close();
  }
}

export async function removeOld(id: string) {
  const db = await existing("atlas-leituras");

  if (!db) {
    return;
  }

  try {
    await transaction(db, ["packets", "media"], true, async (tx) => {
      tx.objectStore("packets").delete(id);
      await read(tx.objectStore("media").delete(IDBKeyRange.bound([id], [id, []])));
    });
  } finally {
    db.close();
  }
}
