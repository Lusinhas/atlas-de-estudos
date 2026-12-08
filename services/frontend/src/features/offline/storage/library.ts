import { scoped, studentId } from "~/features/identity/session/scope";
import { read, transaction } from "~/features/notebook/database";
import { library, names, store } from "./database";
import { removeOld } from "./legacy";
import type { Item, Packet } from "./types";
import { media } from "./types";

export async function downloads(): Promise<Item[]> {
  const db = await library();
  return read(db.transaction("items").objectStore("items").getAll());
}

export async function savePacket(packet: Packet) {
  const images = new Map<string, Blob>();

  for (const asset of media(packet)) {
    const response = await fetch(asset.localUrl, {
      mode: "same-origin",
      credentials: "omit",
      redirect: "error",
      referrerPolicy: "no-referrer",
    });

    if (!response.ok) {
      throw new Error("Uma figura não foi baixada. Tente novamente.");
    }

    images.set(asset.id, await response.blob());
  }

  await store(await library(), packet, images, new Date().toISOString(), false);
  localStorage.removeItem(scoped(`atlas-download-removed:${packet.lesson.lesson.id}`));
}

export async function removePacket(id: string) {
  const db = await library();
  if (!studentId()) {
    await removeOld(id);
  }

  localStorage.setItem(scoped(`atlas-download-removed:${id}`), "1");
  await transaction(db, names, true, async (tx) => {
    tx.objectStore("items").delete(id);
    tx.objectStore("packets").delete(id);
    await read(tx.objectStore("figures").delete(IDBKeyRange.bound([id], [id, []])));
  });
}

export async function loadPacket(id: string) {
  const db = await library();
  return transaction(db, names, false, async (tx) => {
    const packet: Packet | undefined = await read(tx.objectStore("packets").get(id));
    const images = new Map<string, Blob>();

    if (packet) {
      for (const asset of media(packet)) {
        const blob = await read(tx.objectStore("figures").get([id, asset.id]));

        if (blob instanceof Blob) {
          images.set(asset.id, blob);
        }
      }
    }

    return { packet, images };
  });
}
