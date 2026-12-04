import { expect, test } from "bun:test";
import { notebook, vault } from "../../src";
import { database } from "../../src/app/client/local/storage";
import { refresh } from "../../src/app/client/updates/refresh";
import { displayFor } from "../../src/app/client/updates/state";
import { prepare } from "../../src/sync";
import { stamp } from "../support";

test("cada notificação já expõe o caderno e o cofre da mesma leitura", async () => {
  const db = await database();
  const saved = await db.get("meta", "vault");
  const { credentials, phrase } = await prepare();
  const vaultId = credentials.vaultId;
  const recordId = crypto.randomUUID();
  const observed: unknown[] = [];

  const show = () => {
    const row = notebook.read().find((entry) => entry.recordId === recordId);

    observed.push([vault.read().vaultId, row?.value]);
  };
  const unwatchNotebook = notebook.listen(show);
  const unwatchVault = vault.listen(show);

  try {
    const tx = db.transaction(["records", "meta"], "readwrite");
    await tx.objectStore("meta").put({
      key: "vault",
      value: { vaultId, phrase, createdAt: stamp },
    });
    await tx.objectStore("records").put({
      collection: "essay",
      recordId,
      value: "Aula",
      updatedAt: stamp,
      version: 1,
      dirty: false,
      deletedAt: null,
      deviceId: "outro-aparelho",
    });
    await tx.done;

    await refresh();

    const shown = notebook.read().find((entry) => entry.recordId === recordId);
    expect(shown?.revision).toBeString();
    expect(shown?.revision).not.toContain(phrase);
    expect(observed).toEqual([
      [vaultId, "Aula"],
      [vaultId, "Aula"],
    ]);
    displayFor("cofre-anterior", { status: "Resultado anterior" });
    expect(vault.read().status).not.toBe("Resultado anterior");
  } finally {
    unwatchNotebook();
    unwatchVault();
    await db.delete("records", ["essay", recordId]);

    if (saved) {
      await db.put("meta", saved);
    } else {
      await db.delete("meta", "vault");
    }

    await refresh();
  }
});
