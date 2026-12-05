import { expect, spyOn, test } from "bun:test";
import {
  create,
  destroy,
  notebook,
  openLocalNotebook,
  refresh,
  sync,
  vault,
  writeEntry,
} from "../../src";
import * as storage from "../../src/app/client/local/storage";
import { openNotebook, storedVault } from "../../src/local";
import { unlock } from "../../src/sync";
import { first, intercept } from "../support";
import { VaultServer } from "../support/server";

test.each(["rede", "IndexedDB"])(
  "confirma exclusão já aplicada após falha em %s",
  async (failure) => {
    const db = await openNotebook(crypto.randomUUID());
    const connection = spyOn(storage, "database").mockResolvedValue(db);
    const server = new VaultServer();
    const entry = { collection: "note", recordId: "nota" } as const;
    let deleted = false;
    let deletions = 0;
    let status = 410;
    let code = "VAULT_GONE";
    let token = "";
    const put = IDBObjectStore.prototype.put;
    const fault = spyOn(IDBObjectStore.prototype, "put").mockImplementation(function (
      this: IDBObjectStore,
      value,
      key,
    ) {
      if (failure === "IndexedDB" && deleted && value.key === "local-notebooks") {
        throw new DOMException("Falha na cópia local.", "DataError");
      }

      return put.call(this, value, key);
    });

    intercept(async (request) => {
      if (deleted) {
        const id = new URL(request.url).searchParams.get("vaultId");
        expect(
          id === server.id &&
            request.headers.get("Authorization") === `Bearer ${token}`,
        ).toBe(true);

        return Response.json(
          { error: { code, message: "Falha", requestId: "test" } },
          { status },
        );
      }

      const response = await server.handle(request);

      if (request.method === "DELETE") {
        deleted = true;
        deletions += 1;

        if (failure === "rede") {
          throw new TypeError("Conexão interrompida.");
        }
      }

      return response;
    });

    try {
      await db.put("meta", { key: "owner", value: "offline" });
      await writeEntry({ ...entry, value: "Caderno offline" });
      await create("Aparelho");
      token = (await unlock(db)).credentials.authToken;
      await writeEntry({ ...entry, value: "Nota do cofre" });
      await expect(destroy()).rejects.toThrow(
        failure === "rede" ? "Conexão interrompida" : "Falha na cópia local",
      );
      fault.mockRestore();

      await expect(sync()).rejects.toThrow("cofre foi excluído");
      status = 401;
      await expect(destroy()).rejects.toThrow("Acesso ao cofre recusado");
      status = 410;
      code = "OUTRO_ERRO";
      await expect(destroy()).rejects.toThrow("indisponível");
      expect((await storedVault(db))?.vaultId).toBe(server.id);
      expect(vault.read().localNotebooks).toBeEmpty();
      expect(first(notebook.read().slice()).value).toBe("Nota do cofre");

      code = "VAULT_GONE";
      await destroy();
      expect(await storedVault(db)).toBeNull();
      expect(deletions).toBe(1);

      expect(first(notebook.read().slice()).value).toBe("Caderno offline");
      await openLocalNotebook(server.id);
      expect(first(notebook.read().slice()).value).toBe("Nota do cofre");
    } finally {
      fault.mockRestore();
      connection.mockRestore();
      db.close();
      await refresh();
    }
  },
);
