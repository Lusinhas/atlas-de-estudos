import { expect, spyOn, test } from "bun:test";
import {
  create,
  destroy,
  disconnect,
  notebook,
  openLocalNotebook,
  refresh,
  vault,
  writeEntry,
} from "../../src";
import * as storage from "../../src/app/client/local/storage";
import { openNotebook } from "../../src/local";
import { first, intercept } from "../support";
import { VaultServer } from "../support/server";

test("reabre a cópia de um cofre excluído sem misturá-la ao caderno offline", async () => {
  const db = await openNotebook(crypto.randomUUID());
  const connection = spyOn(storage, "database").mockResolvedValue(db);
  const server = new VaultServer();
  intercept((request) => server.handle(request));
  const entry = { collection: "note", recordId: "leitura" } as const;

  try {
    await db.put("meta", { key: "owner", value: "offline" });
    await writeEntry({ ...entry, value: "Anotação offline" });
    await create("Primeiro cofre");
    const other = server.id;
    await writeEntry({ ...entry, value: "Outro cofre" });
    await disconnect();

    await create("Segundo cofre");
    const deleted = server.id;
    await writeEntry({ ...entry, value: "Anotação do cofre excluído" });
    await expect(openLocalNotebook("offline")).rejects.toThrow("Desconecte");
    expect(vault.read().localNotebooks).toBeEmpty();

    await destroy();
    const requests = server.payloads.length;
    expect(vault.read().vaultId).toBeNull();
    expect(vault.read().localNotebooks).toEqual([
      { id: "offline", deletedAt: null, active: true },
      { id: deleted, deletedAt: expect.any(String), active: false },
    ]);
    expect(first(notebook.read().slice()).value).toBe("Anotação offline");

    await expect(openLocalNotebook(other)).rejects.toThrow("não está disponível");
    await openLocalNotebook(deleted);
    expect(first(notebook.read().slice()).value).toBe("Anotação do cofre excluído");
    expect(vault.read().localNotebooks.find((copy) => copy.active)?.id).toBe(deleted);
    expect(vault.read().vaultId).toBeNull();

    await openLocalNotebook("offline");
    expect(first(notebook.read().slice()).value).toBe("Anotação offline");
    expect(server.payloads).toHaveLength(requests);
  } finally {
    connection.mockRestore();
    db.close();
    await refresh();
  }
});
