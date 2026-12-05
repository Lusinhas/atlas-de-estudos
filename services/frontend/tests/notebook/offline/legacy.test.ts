import { afterAll, expect, test } from "bun:test";
import "fake-indexeddb/auto";
import { openStore, read, transaction } from "~/features/notebook/local/database";
import {
  downloads,
  loadPacket,
  removePacket,
} from "~/features/notebook/offline/storage";

const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");

afterAll(() => {
  if (original) {
    Object.defineProperty(globalThis, "localStorage", original);
  } else {
    Reflect.deleteProperty(globalThis, "localStorage");
  }
});

test("migra apenas pacotes completos e remove a mídia das duas bases", async () => {
  const markers = new Map();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (k: string) => markers.get(k),
      setItem: (k: string, v: string) => markers.set(k, v),
    },
  });

  const db = await openStore("atlas-leituras", 1, (target) => {
    target.createObjectStore("packets", { keyPath: "id" });
    target.createObjectStore("media", { keyPath: ["lesson", "url"] });
  });
  const url = "/api/assets/geo.png";
  const figure = { id: "pic", url, bytes: 3 };
  await transaction(db, ["media", "packets"], true, async (tx) => {
    for (const id of ["available", "incomplete"]) {
      tx.objectStore("packets").put({
        id,
        title: "Geometria",
        detail: {
          lesson: { id, title: "Geometria" },
          assets: [figure],
        },
        questions: new Array(5).fill({ assets: [] }),
        assets: [figure],
        savedAt: "2026-05-01",
      });
    }

    await read(
      tx.objectStore("media").add({
        lesson: "available",
        url,
        body: new Blob(["abc"], { type: "image/png" }),
      }),
    );
  });

  expect((await downloads()).map((row) => row.id)).toEqual(["available"]);
  expect(await (await loadPacket("available")).images.get("pic")?.text()).toBe("abc");
  await removePacket("available");

  expect(await downloads()).toEqual([]);
  expect(await read(db.transaction("media").objectStore("media").count())).toBe(0);
  expect(
    await read(db.transaction("packets").objectStore("packets").getAllKeys()),
  ).toEqual(["incomplete"]);
  db.close();
});
