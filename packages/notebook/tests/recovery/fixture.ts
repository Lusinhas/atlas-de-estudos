import "fake-indexeddb/auto";
import { openDB } from "idb";
import { openNotebook } from "../../src/local";

export function stamp() {
  return new Date("2026-12-04T10:00:00Z").toISOString();
}

export function rewriteNote(owner: string, text: string) {
  return {
    owner,
    collection: "note",
    recordId: "note-a",
    value: { title: "Nota de teste", text },
    updatedAt: stamp(),
    deletedAt: null,
    deviceId: "device-a",
    version: 2,
    pending: owner !== "local",
  };
}

export async function recoveryFixture(input: ReturnType<typeof rewriteNote>[]) {
  const source = crypto.randomUUID();
  const db = await openNotebook(crypto.randomUUID());
  const rewrite = await openDB(source, 1, {
    upgrade(database) {
      database.createObjectStore("meta");
      database.createObjectStore("records", {
        keyPath: ["owner", "collection", "recordId"],
      });
    },
  });

  for (const row of input) {
    await rewrite.put("records", row);
  }
  rewrite.close();

  return { db, source };
}
