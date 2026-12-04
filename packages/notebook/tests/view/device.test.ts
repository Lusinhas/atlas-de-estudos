import { expect, test } from "bun:test";
import { create, destroy, disconnect, rename, revoke, vault } from "../../src";
import { database } from "../../src/app/client/local/storage";
import { attach, localDevice, storedVault, unlink } from "../../src/local";
import { prepare } from "../../src/sync";
import { first, intercept } from "../support";
import { VaultServer } from "../support/server";

test.each(["rename", "revoke", "destroy"])(
  "um retorno atrasado de %s conserva o novo vínculo e perfil",
  async (operation) => {
    const db = await database();
    const server = new VaultServer();
    const other = await prepare();
    let waiting = false;

    intercept(async (request) => {
      const reply = await server.handle(request);

      if (waiting && (request.method === "DELETE" || request.method === "POST")) {
        waiting = false;
        const device = { ...(await localDevice(db)), name: "Perfil B" };

        await unlink(db);
        await attach(db, device, other.credentials.vaultId, other.phrase);
      }

      return reply;
    });

    try {
      await create("Perfil A");
      const { id } = first(vault.read().devices);
      waiting = true;
      const actions = {
        rename: () => rename(id, "Nome do perfil A"),
        revoke: () => revoke(id),
        destroy,
      };

      await expect(actions[operation as keyof typeof actions]()).rejects.toThrow(
        "vínculo",
      );

      expect((await localDevice(db)).name).toBe("Perfil B");
      expect((await storedVault(db))?.vaultId).toBe(other.credentials.vaultId);
    } finally {
      await disconnect();
    }
  },
);
