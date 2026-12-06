import type { Device, Profile } from "~/features/notebook/database";
import { transaction } from "~/features/notebook/database";
import {
  changeOwner,
  database,
  ensureOwner,
  forgetLegacyLink,
} from "~/features/notebook/profile";
import { RemoteError } from "./client";
import { connected } from "./links";

export async function rename(local: Profile, target: Device, name: string) {
  const { client } = await connected();

  if (client.identity.vaultId !== local.owner) {
    throw new Error("O caderno ativo mudou. Reabra esta página.");
  }

  const device = { ...target, name: name.trim() };

  if (!(await client.current()).devices.some((item) => item.id === device.id)) {
    throw new Error("O vínculo deste aparelho foi removido.");
  }

  await client.register(device);

  if (device.id !== local.device.id) {
    return;
  }

  await transaction(await database(), ["meta"], true, async (tx) => {
    await ensureOwner(tx, local.owner);
    tx.objectStore("meta").put({ key: "device", value: device });
  });
}

export async function remove(local: Profile, confirm: string) {
  const { client } = await connected();

  if (client.identity.vaultId !== local.owner) {
    throw new Error("O caderno ativo mudou. Reabra esta página.");
  }

  if (confirm === "delete") {
    try {
      await client.request("vaults/me", "DELETE");
    } catch (error) {
      if (
        !(
          error instanceof RemoteError &&
          error.status === 410 &&
          error.code === "VAULT_GONE"
        )
      ) {
        throw error;
      }
    }
  } else if (confirm !== "local") {
    await client.request(`vaults/devices/${encodeURIComponent(confirm)}`, "DELETE");
  }

  if (["delete", "local", local.device.id].includes(confirm)) {
    await forgetLegacyLink(local.owner);
    await changeOwner(local.owner);
  }
}
