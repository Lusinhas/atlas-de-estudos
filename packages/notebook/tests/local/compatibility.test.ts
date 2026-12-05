import "fake-indexeddb/auto";
import { expect, test } from "bun:test";
import { openDB } from "idb";
import { readEntry } from "../../src";
import {
  checkpoint,
  localDevice,
  openNotebook,
  publicEntry,
  storedVault,
} from "../../src/local";
import { prepare } from "../../src/sync";
import { stamp } from "../support";

test("abre o banco v1 e conserva a frase, o cursor e o progresso", async () => {
  const name = crypto.randomUUID();
  const { phrase, credentials } = await prepare();
  const original = await openDB(name, 1, {
    upgrade(db) {
      const records = db.createObjectStore("records", {
        keyPath: ["collection", "recordId"],
      });
      records.createIndex("by-collection", "collection");
      db.createObjectStore("meta", { keyPath: "key" });
    },
  });
  const device = { id: "device-antigo", name: "Escola", platform: "Linux" };
  const vault = { vaultId: credentials.vaultId, phrase, createdAt: stamp };
  const sync = { cursor: "anterior", lastSyncAt: stamp };
  const value = { completedAt: stamp, title: "Água" };

  await original.put("meta", { key: "device", value: device });
  await original.put("meta", { key: "vault", value: vault });
  await original.put("meta", { key: "sync", value: sync });
  await original.put("records", {
    collection: "progress",
    recordId: "lesson:agua",
    value,
    updatedAt: stamp,
    deletedAt: null,
    deviceId: device.id,
    version: 2,
    dirty: false,
  });
  original.close();

  const db = await openNotebook(name);
  expect(await localDevice(db)).toEqual(device);
  expect(await storedVault(db)).toEqual(vault);
  expect(await checkpoint(db)).toEqual(sync);
  expect((await db.getAll("records")).map(publicEntry)).toEqual([
    { collection: "progress", recordId: "agua", value, updatedAt: stamp },
  ]);
  db.close();
});

test("lê o rascunho persistido pela chave e omite os registros excluídos", async () => {
  const db = await openNotebook();
  const recordId = crypto.randomUUID();
  const value = { text: "Primeira versão da redação" };
  const entry = {
    collection: "essay",
    recordId,
    updatedAt: stamp,
    value,
  } as const;
  const row = { ...entry, deviceId: "local", dirty: true, version: 1 };

  try {
    expect(await readEntry("essay", recordId)).toBeUndefined();
    await db.put("records", { ...row, deletedAt: null });

    expect(await readEntry("essay", recordId)).toEqual(entry);
    expect(await readEntry("note", recordId)).toBeUndefined();

    await db.put("records", { ...row, value: null, deletedAt: stamp });
    expect(await readEntry("essay", recordId)).toBeUndefined();
  } finally {
    await db.delete("records", ["essay", recordId]);
    db.close();
  }
});
