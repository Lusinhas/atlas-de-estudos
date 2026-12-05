import { read, transaction } from "~/features/notebook/local/database";
import type { Packet } from "./types";
export const names = ["items", "packets", "figures"];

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
