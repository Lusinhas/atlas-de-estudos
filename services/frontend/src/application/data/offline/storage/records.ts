import { installReader } from "../download/worker";
import { answer, committed, openLibrary } from "./database";
import type { OfflineItem, OfflinePlan, Packet } from "./types";

const stores = ["items", "packets", "figures"];
let reader: Promise<void> | undefined;

export async function listOffline(): Promise<OfflineItem[]> {
  const db = await openLibrary();
  const items = await answer<OfflineItem[]>(
    db.transaction("items").objectStore("items").getAll(),
  );

  if (!reader && items.some((item) => item.recovered) && navigator.onLine) {
    reader = installReader().catch(() => {
      reader = undefined;
    });
  }

  return items.sort((a, b) => b.savedAt.localeCompare(a.savedAt));
}

export async function loadPacket(id: string): Promise<Packet | undefined> {
  const db = await openLibrary();

  return answer(db.transaction("packets").objectStore("packets").get(id));
}

export async function loadImage(id: string, asset: string): Promise<Blob | undefined> {
  const db = await openLibrary();

  return answer(db.transaction("figures").objectStore("figures").get([id, asset]));
}

export async function savePacket(plan: OfflinePlan, figures: Map<string, Blob>) {
  if (plan.assets.some((asset) => figures.get(asset.id)?.size !== asset.bytes)) {
    throw new Error("O download da aula está incompleto.");
  }

  const db = await openLibrary();
  const tx = db.transaction(stores, "readwrite");
  const done = committed(tx);
  const item: OfflineItem = {
    id: plan.id,
    title: plan.title,
    bytes: plan.bytes,
    savedAt: new Date().toISOString(),
  };

  try {
    tx.objectStore("items").put(item);
    tx.objectStore("packets").put(plan.packet, plan.id);
    const media = tx.objectStore("figures");
    media.delete(range(plan.id));

    for (const [asset, blob] of figures) {
      media.put(blob, [plan.id, asset]);
    }
  } catch (error) {
    tx.abort();
    await done.catch(() => {});
    throw error;
  }

  await done;
}

export async function removeOffline(id: string) {
  const db = await openLibrary();
  const tx = db.transaction(stores, "readwrite");
  tx.objectStore("items").delete(id);
  tx.objectStore("packets").delete(id);
  tx.objectStore("figures").delete(range(id));
  await committed(tx);
}

function range(id: string) {
  return IDBKeyRange.bound([id], [id, []]);
}
