import { createDeviceId, createDeviceName, vaultCreateSchema } from "@atlas/core";
import { requireVault } from "./metadata";
import type { Database, Profile } from "./schema";

export async function localDevice(db: Database): Promise<Profile> {
  const existing = readProfile(await db.get("meta", "device"));

  if (existing) {
    return existing;
  }

  const tx = db.transaction("meta", "readwrite");
  const device = readProfile(await tx.store.get("device"));

  if (device) {
    await tx.done;

    return device;
  }

  const profile = {
    id: createDeviceId(),
    name: createDeviceName().slice(0, 80),
    platform: (globalThis.navigator?.platform ?? "Navegador").slice(0, 80),
  };

  await tx.store.put({ key: "device", value: profile });
  await tx.done;

  return profile;
}

export function readProfile(row?: { value: unknown }): Profile | undefined {
  if (!row) {
    return undefined;
  }

  const parsed = vaultCreateSchema.shape.device.safeParse(row.value);

  if (!parsed.success) {
    throw new Error("O perfil salvo neste aparelho é inválido.");
  }

  return { ...parsed.data, platform: parsed.data.platform ?? "" };
}

export async function saveProfile(db: Database, vaultId: string, profile: Profile) {
  const tx = db.transaction("meta", "readwrite");
  const member = await tx.store.get("vault");

  requireVault(vaultId, member);

  const current = readProfile(await tx.store.get("device"));

  if (current?.id !== profile.id) {
    throw new Error("O perfil deste aparelho mudou durante a sincronização.");
  }

  await tx.store.put({ key: "device", value: profile });
  await tx.done;
}

export function validName(input: string) {
  const name = input.trim();

  if (!name || name.length > 80) {
    throw new Error("Informe um nome de até 80 caracteres para o aparelho.");
  }

  return name;
}
