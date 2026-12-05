import { expect, spyOn, test } from "bun:test";
import { removeEntry, writeEntry } from "../../src";
import {
  create,
  destroy,
  disconnect,
  join,
  notebook,
  phrase,
  rename,
  revoke,
  sync,
  vault,
} from "../../src/app/client";
import * as storage from "../../src/app/client/local/storage";
import { refresh } from "../../src/app/client/updates/refresh";
import { localDevice, openNotebook } from "../../src/local";
import { first, intercept, stamp } from "../support";
import { VaultServer } from "../support/server";

test("gerencia o cofre sem expor a frase ou apagar o caderno local", async () => {
  const db = await openNotebook(crypto.randomUUID());
  const connection = spyOn(storage, "database").mockResolvedValue(db);

  try {
    await localDevice(db);
    await lifecycle();
  } finally {
    connection.mockRestore();
    db.close();
    await refresh();
  }
});

async function lifecycle() {
  const server = new VaultServer();
  intercept((request) => server.handle(request));
  const entry = {
    collection: "bookmark",
    recordId: "tema",
    value: "página salva",
  } as const;

  await writeEntry(entry);
  const secret = await create("Mesa");
  const device = first(vault.read().devices);
  expect(secret.startsWith("ATLAS1-")).toBe(true);
  expect(await phrase()).toBe(secret);
  expect(device.name).toBe("Mesa");
  expect(vault.read().lastSyncAt).toBeString();

  await rename(device.id, "Biblioteca");
  expect(first(vault.read().devices).name).toBe("Biblioteca");
  server.devices.set("aposentado", {
    ...device,
    id: "aposentado",
    name: "Antigo",
    lastSeenAt: stamp,
  });
  await revoke("aposentado");
  expect(server.devices.has("aposentado")).toBe(false);

  await disconnect();
  expect(vault.read().vaultId).toBeNull();
  expect(first(notebook.read().slice()).value).toBe(entry.value);
  await join(secret, "Novo nome");
  expect(vault.read().vaultId).toBe(server.id);

  server.devices.delete(device.id);
  const before = server.received;
  await expect(sync()).rejects.toThrow("desconectado");
  expect(server.received).toBe(before);
  server.devices.set(device.id, device);

  await destroy();
  expect(vault.read().vaultId).toBeNull();
  expect(first(notebook.read().slice()).value).toBe(entry.value);
  expect(server.payloads.join(" ")).not.toContain(entry.value);
  expect(server.payloads.join(" ")).not.toContain(secret);

  await removeEntry(entry.collection, entry.recordId);
  expect(notebook.read()).toHaveLength(0);
}
