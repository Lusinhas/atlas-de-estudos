import "fake-indexeddb/auto";
import { expect, spyOn, test } from "bun:test";
import { localDevice, openNotebook, readNotebook, saveProfile } from "../../src/local";
import { fixture } from "../support";

test("lê o perfil e os registros em uma única transação de leitura", async () => {
  const db = await openNotebook(crypto.randomUUID());
  const profile = await localDevice(db);
  const transaction = spyOn(IDBDatabase.prototype, "transaction");

  try {
    const snapshot = await readNotebook(db);

    expect(snapshot.deviceId).toBe(profile.id);
    expect(snapshot.rows).toBeEmpty();
    expect(transaction.mock.calls).toEqual([[["meta", "records", "archives"]]]);
  } finally {
    transaction.mockRestore();
    db.close();
  }
});

test("uma resposta de renomeação só altera o perfil que iniciou o pedido", async () => {
  const { db, device, credentials } = await fixture();
  const current = { ...device, name: "Atual", id: crypto.randomUUID() };

  try {
    await db.put("meta", { key: "device", value: current });
    await expect(saveProfile(db, credentials.vaultId, device)).rejects.toThrow(
      "perfil",
    );
    expect(await localDevice(db)).toEqual(current);
  } finally {
    db.close();
  }
});

test("duas abas criam o mesmo perfil e detectam dados inválidos", async () => {
  const name = crypto.randomUUID();
  const [first, second] = await Promise.all([openNotebook(name), openNotebook(name)]);

  try {
    const [left, right] = await Promise.all([
      readNotebook(first),
      readNotebook(second),
    ]);

    expect(right.deviceId).toBe(left.deviceId);
    await second.put("meta", { key: "device", value: {} });
    await expect(readNotebook(first)).rejects.toThrow("perfil");
  } finally {
    first.close();
    second.close();
  }
});
