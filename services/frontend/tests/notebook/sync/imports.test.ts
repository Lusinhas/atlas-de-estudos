import { afterAll, beforeAll, expect, test } from "bun:test";
import { IDBFactory } from "fake-indexeddb";
import { openStore, read, transaction } from "~/features/notebook/database";
import { entries } from "~/features/notebook/local";
import { writeOwner } from "~/features/notebook/owner";
import {
  importLocal,
  pendingImport,
  postponeImport,
} from "~/features/notebook/profile";

const globals = ["window", "document", "indexedDB"] as const;
const saved = globals.map((name) => Object.getOwnPropertyDescriptor(globalThis, name));
const root = { dataset: { student: "ana" } as Record<string, string | undefined> };
const visitor = {
  collection: "note",
  recordId: "question:77",
  value: { body: "Anotada antes de entrar" },
  deviceId: "visitante",
  updatedAt: "2026-07-01T10:00:00.000Z",
  deletedAt: null,
  version: 1,
  dirty: true,
};

beforeAll(async () => {
  const values = { window: new EventTarget(), document: { documentElement: root } };
  writeOwner("ana");

  for (const [name, value] of Object.entries(values)) {
    Object.defineProperty(globalThis, name, { configurable: true, value });
  }

  Object.defineProperty(globalThis, "indexedDB", {
    configurable: true,
    value: new IDBFactory(),
  });

  const db = await openStore("atlas-vivo", 2, (target) => {
    target.createObjectStore("records", { keyPath: ["collection", "recordId"] });
    target.createObjectStore("meta", { keyPath: "key" });
  });
  await transaction(db, ["records", "meta"], true, async (tx) => {
    await read(tx.objectStore("records").put(visitor));
    await read(tx.objectStore("meta").put({ key: "vault", value: { phrase: "x" } }));
  });
  db.close();
});

afterAll(() => {
  globals.forEach((name, index) => {
    const original = saved[index];

    if (original) {
      Object.defineProperty(globalThis, name, original);
    } else {
      Reflect.deleteProperty(globalThis, name);
    }
  });
});

test("oferece as anotações do aparelho, adia e depois adiciona sem apagar", async () => {
  expect(await pendingImport()).toEqual({ count: 1, later: false });

  await postponeImport();
  expect(await pendingImport()).toEqual({ count: 1, later: true });

  expect(await importLocal()).toBe(1);
  expect(await pendingImport()).toBeNull();
  expect(
    (await entries()).map((row) => [row.recordId, row.dirty, row.version]),
  ).toEqual([["question:77", true, 1]]);

  const source = await openStore("atlas-vivo");
  const kept = await read(
    source.transaction("records").objectStore("records").getAll(),
  );
  const meta = await read(source.transaction("meta").objectStore("meta").getAll());
  source.close();

  expect(kept).toHaveLength(1);
  expect(meta.map((row) => row.key)).toEqual(["imported"]);
});

test("outra conta no mesmo aparelho não recebe a oferta já aceita", async () => {
  root.dataset.student = "bia";
  writeOwner("bia");

  expect(await pendingImport()).toBeNull();
  expect(await entries()).toEqual([]);
});
