import { convert, type Lesson } from "./packet";
import { object, openRewrite, read, storedFiles } from "./source";

const stores = ["items", "packets", "figures"];

export async function recoverOfflineLibrary(
  target: IDBDatabase,
  name = "atlas-leituras",
) {
  const source = await openRewrite(name);
  if (!source) {
    return;
  }

  try {
    if (
      !source.objectStoreNames.contains("packets") ||
      !source.objectStoreNames.contains("media")
    ) {
      return;
    }

    const packets = await read<unknown[]>(
      source.transaction("packets").objectStore("packets").getAll(),
    );

    for (const packet of packets) {
      const { id } = object(packet);
      if (typeof id !== "string" || (await imported(target, id))) {
        continue;
      }

      const lesson = convert(packet, await storedFiles(source, id));
      if (lesson) {
        await store(target, lesson);
      }
    }
  } finally {
    source.close();
  }
}

function imported(target: IDBDatabase, id: string) {
  return read(target.transaction("packets").objectStore("packets").getKey(marker(id)));
}

function marker(id: string) {
  return ["rewrite", id];
}

function store(target: IDBDatabase, lesson: Lesson) {
  return new Promise<void>((resolve, reject) => {
    const tx = target.transaction(stores, "readwrite");
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error);
    const { id } = lesson.item;
    const items = tx.objectStore("items");
    const packets = tx.objectStore("packets");
    const migrated = packets.getKey(marker(id));

    migrated.onsuccess = () => {
      if (migrated.result !== undefined) {
        return;
      }

      const previous = items.getKey(id);
      previous.onsuccess = () => {
        packets.put(true, marker(id));
        if (previous.result === undefined) {
          save(tx, items, packets, lesson);
        }
      };
    };
  });
}

function save(
  tx: IDBTransaction,
  items: IDBObjectStore,
  packets: IDBObjectStore,
  lesson: Lesson,
) {
  const { id } = lesson.item;
  items.add(lesson.item);
  packets.put(lesson.packet, id);
  const figures = tx.objectStore("figures");
  for (const [asset, blob] of lesson.figures) {
    figures.put(blob, [id, asset]);
  }
}
