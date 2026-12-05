import { expect, test } from "bun:test";
import { decryptSyncRecord, type EncryptedRecord } from "@atlas/core";
import { checkpoint } from "../../src/local";
import { cycle, send } from "../../src/sync";
import { encrypted, first, fixture, intercept, stamp } from "../support";
import { VaultServer } from "../support/server";

test("envia lotes cifrados e retoma após falha sem perder registros", async () => {
  const session = await fixture();
  const { db, records, device, credentials } = session;
  const value = "conteúdo particular";
  const sizes: number[] = [];
  let interrupt = true;

  for (let index = 0; index < 19; index++) {
    const recordId = String(index);

    await records.edit({ collection: "answer", recordId, value }, device.id, false);
  }

  intercept(async (request) => {
    const envelope = await request.text();
    expect(envelope).not.toContain(value);
    expect(envelope).not.toContain(credentials.authToken);
    const { records: batch } = JSON.parse(envelope) as {
      records: EncryptedRecord[];
    };
    expect(batch.some((record) => Object.hasOwn(record, "revision"))).toBe(false);
    sizes.push(batch.length);

    if (interrupt && sizes.length === 2) {
      return new Response(null, { status: 503 });
    }

    expect(await decryptSyncRecord({ ...credentials, record: first(batch) })).toBe(
      value,
    );
    const applied = batch.map((row) => ({ ...row, serverUpdatedAt: stamp }));

    return {
      vaultId: credentials.vaultId,
      serverTime: stamp,
      applied,
      unchanged: [],
      conflicts: [],
    };
  });

  await expect(send(session)).rejects.toThrow();
  expect(await records.pending()).toHaveLength(3);
  interrupt = false;
  await send(session);

  expect(sizes).toEqual([16, 3, 3]);
  expect(await records.pending()).toHaveLength(0);
  db.close();
});

test("uma rejeição de versão é autenticada e gera um reenvio", async () => {
  const session = await fixture();
  const { db, records, device, credentials } = session;
  const entry = {
    collection: "note",
    recordId: "nova",
    value: "local",
  } as const;
  const server = await encrypted(session, entry.recordId, "remota");
  await records.edit(entry, device.id, false);

  intercept(() => ({
    vaultId: credentials.vaultId,
    serverTime: stamp,
    applied: [],
    unchanged: [],
    conflicts: [{ ...entry, server }],
  }));
  await send(session);

  expect(await records.pending()).toMatchObject([{ value: "local", version: 9 }]);
  db.close();
});

test.each([false, true])(
  "a quarta passagem verifica se restam edições: %s",
  async (editAgain) => {
    const session = await fixture();
    const { db, records, device, credentials } = session;
    const remote = new VaultServer();
    remote.id = credentials.vaultId;
    remote.devices.set(device.id, {
      ...device,
      createdAt: stamp,
      lastSeenAt: stamp,
    });
    const entry = { collection: "note", recordId: "concorrente" } as const;
    let uploads = 0;

    intercept(async (request) => {
      if (request.url.includes("/push") && ++uploads <= (editAgain ? 4 : 3)) {
        await records.edit({ ...entry, value: uploads }, device.id, false);
      }

      return remote.handle(request);
    });
    await records.edit({ ...entry, value: 0 }, device.id, false);

    try {
      if (editAgain) {
        await expect(cycle(session)).rejects.toThrow("alterações concorrentes");
        expect((await checkpoint(db)).lastSyncAt).toBeNull();
      } else {
        await expect(cycle(session)).resolves.toMatchObject({
          vaultId: remote.id,
        });
        expect((await checkpoint(db)).lastSyncAt).toEqual(expect.any(String));
      }

      expect(uploads).toBe(4);
      expect(await records.pending()).toHaveLength(editAgain ? 1 : 0);
    } finally {
      db.close();
    }
  },
);
