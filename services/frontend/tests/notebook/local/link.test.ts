import { expect, test } from "bun:test";
import { IDBFactory } from "fake-indexeddb";
import { openStore, read, transaction } from "~/features/notebook/database";
import { forgetLegacyLink, legacyLink } from "~/features/notebook/profile";

test("desconectar impede restaurar a frase antiga e preserva os demais dados", async () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, "indexedDB");
  Object.defineProperty(globalThis, "indexedDB", {
    configurable: true,
    value: new IDBFactory(),
  });

  const db = await openStore("atlas-caderno", 1, (store) => {
    store.createObjectStore("meta");
  });

  try {
    const owner = { vaultId: crypto.randomUUID(), device: { id: crypto.randomUUID() } };
    const phrase = crypto.randomUUID();
    await transaction(db, ["meta"], true, async (tx) => {
      await read(tx.objectStore("meta").put({ ...owner, phrase }, "vault"));
    });

    await forgetLegacyLink(crypto.randomUUID());
    expect((await legacyLink())?.phrase).toBe(phrase);

    await forgetLegacyLink(owner.vaultId);
    expect(await legacyLink()).toBeUndefined();
    expect(await read(db.transaction("meta").objectStore("meta").get("vault"))).toEqual(
      owner,
    );
  } finally {
    db.close();

    if (original) {
      Object.defineProperty(globalThis, "indexedDB", original);
    } else {
      Reflect.deleteProperty(globalThis, "indexedDB");
    }
  }
});
