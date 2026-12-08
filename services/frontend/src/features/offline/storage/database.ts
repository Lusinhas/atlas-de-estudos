import { scoped, studentId } from "~/features/identity/session/scope";
import { openStore, read, transaction } from "~/features/notebook/database";
import { libraryStore } from "~/features/notebook/worker/policy";
import { importOld } from "./legacy";
import type { Packet } from "./types";

export const names = ["items", "packets", "figures"];

let opening: { name: string; db: Promise<IDBDatabase> } | undefined;

export function library() {
  const name = scoped(libraryStore);

  if (opening?.name !== name) {
    const previous = opening;
    const db = initialize(name).catch((error) => {
      opening = undefined;
      throw error;
    });

    opening = { name, db };
    void previous?.db.then(
      (store) => store.close(),
      () => undefined,
    );
  }

  return opening.db;
}

async function initialize(name: string) {
  const db = await openStore(name, 1, (target) => {
    target.createObjectStore("items", { keyPath: "id" });
    target.createObjectStore("packets");
    target.createObjectStore("figures");
  });
  db.onversionchange = () => {
    db.close();

    if (opening?.name === name) {
      opening = undefined;
    }
  };

  if (studentId()) {
    return db;
  }

  const ids = await read(db.transaction("items").objectStore("items").getAllKeys());
  await importOld(new Set(ids), (packet, images, date) =>
    store(db, packet, images, date, true),
  );

  return db;
}

export async function store(
  db: IDBDatabase,
  packet: Packet,
  images: Map<string, Blob>,
  savedAt: string,
  preserve: boolean,
) {
  const { id, title } = packet.lesson.lesson;
  const bytes =
    [...images.values()].reduce((sum, image) => sum + image.size, 0) +
    new Blob([JSON.stringify(packet)]).size;
  await transaction(db, names, true, async (tx) => {
    const items = tx.objectStore("items");

    if (preserve && (await read(items.get(id)))) {
      return;
    }

    const figures = tx.objectStore("figures");
    figures.delete(IDBKeyRange.bound([id], [id, []]));

    for (const [key, blob] of images) {
      figures.put(blob, [id, key]);
    }

    tx.objectStore("packets").put(packet, id);
    items.put({ id, title, bytes, savedAt });
  });
}
