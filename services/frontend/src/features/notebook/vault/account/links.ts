import type { Device } from "~/features/notebook/local/database";
import { changeOwner, legacyLink, profile } from "~/features/notebook/local/profile";
import { createPhrase, derive } from "~/features/notebook/vault/identity";
import { VaultClient } from "./client";

export async function connect(name: string, supplied?: string) {
  if (!name.trim()) {
    throw new Error("Informe o nome deste aparelho.");
  }

  const before = await profile();
  const phrase = supplied === undefined ? await createPhrase() : supplied.trim();
  const identity = await derive(phrase);
  const client = new VaultClient(identity);
  const device: Device = { ...before.device, name: name.trim() };

  if (supplied === undefined) {
    await client.request("vaults", "POST", {
      vaultId: identity.vaultId,
      authHash: identity.authHash,
      device,
    });
  } else {
    await client.request("vaults/authenticate", "POST", { vaultId: identity.vaultId });
    await client.register(device);
  }

  const vault = {
    vaultId: identity.vaultId,
    phrase,
    createdAt: new Date().toISOString(),
  };
  await changeOwner(before.owner, vault, device, supplied === undefined);
}

export async function restoreLink() {
  const before = await profile();
  const legacy = await legacyLink();

  if (!legacy) {
    throw new Error("Nenhum vínculo anterior foi encontrado.");
  }

  const client = new VaultClient(await derive(legacy.phrase));
  const remote = await client.current();

  if (
    remote.vaultId !== legacy.vaultId ||
    !remote.devices.some((device) => device.id === legacy.device.id)
  ) {
    throw new Error("Este aparelho já não está vinculado ao cofre.");
  }

  await changeOwner(
    before.owner,
    {
      vaultId: legacy.vaultId,
      phrase: legacy.phrase,
      createdAt: new Date().toISOString(),
    },
    legacy.device,
  );
}

export async function connected() {
  const local = await profile();

  if (!local.vault) {
    throw new Error("Conecte o caderno a um cofre.");
  }

  const client = new VaultClient(await derive(local.vault.phrase));

  if (client.identity.vaultId !== local.owner || local.vault.vaultId !== local.owner) {
    throw new Error("Confira o vínculo deste aparelho antes de sincronizar.");
  }

  return { local, client };
}
