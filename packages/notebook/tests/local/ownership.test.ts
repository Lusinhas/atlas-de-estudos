import { expect, test } from "bun:test";
import { openDB } from "idb";
import { attach, localDevice, openNotebook, Records, unlink } from "../../src/local";
import { connect, cycle, prepare, unlock } from "../../src/sync";
import { first, intercept, stamp } from "../support";
import { VaultServer } from "../support/server";

const entry = {
  collection: "note",
  recordId: "local",
  value: "Caderno A",
} as const;

test("alterna cofres e recupera as pendências isoladas de cada um", async () => {
  const db = await openNotebook(crypto.randomUUID());
  const device = await localDevice(db);
  const records = new Records(db);
  const a = new VaultServer();
  const b = new VaultServer();
  const second = await prepare();
  b.id = second.credentials.vaultId;
  intercept((request) => {
    const vault = new URL(request.url).searchParams.get("vaultId") === b.id ? b : a;

    return vault.handle(request);
  });

  await records.edit(entry, device.id, false);
  const phrase = await connect(db, "Mesa");
  const previous = await unlock(db);
  await cycle(previous);
  await unlink(db);
  expect(first(await records.list()).value).toBe(entry.value);
  await records.edit({ ...entry, value: "Revisão em A" }, device.id, false);

  await connect(db, "Mesa", second.phrase);
  await cycle(await unlock(db));
  expect(b.payloads.some((body) => body.includes('"records"'))).toBe(false);
  expect(await records.list()).toBeEmpty();
  await records.edit({ ...entry, value: "Caderno B" }, device.id, false);
  await expect(previous.records.pending()).rejects.toThrow("vínculo");
  await expect(previous.records.merge([])).rejects.toThrow("vínculo");
  await unlink(db);

  await connect(db, "Mesa", phrase);
  expect(first(await records.pending()).value).toBe("Revisão em A");
  await cycle(await unlock(db));
  expect(await records.pending()).toBeEmpty();
  await unlink(db);
  await connect(db, "Mesa", second.phrase);
  expect(first(await records.pending()).value).toBe("Caderno B");
  db.close();
});

test("isola os registros v1 desconectados de origem desconhecida", async () => {
  const name = crypto.randomUUID();
  const legacy = await openDB(name, 1, {
    upgrade(db) {
      const records = db.createObjectStore("records", {
        keyPath: ["collection", "recordId"],
      });
      records.createIndex("by-collection", "collection");
      db.createObjectStore("meta", { keyPath: "key" });
    },
  });
  await legacy.put("records", {
    ...entry,
    version: 3,
    deviceId: "anterior",
    updatedAt: stamp,
    deletedAt: null,
    dirty: true,
  });
  legacy.close();

  const db = await openNotebook(name);
  const device = await localDevice(db);
  const vault = await prepare();
  const records = new Records(db);
  await attach(db, device, vault.credentials.vaultId, vault.phrase);
  expect(await records.list()).toBeEmpty();
  await unlink(db);
  expect(first(await records.list()).value).toBe(entry.value);
  db.close();
});
