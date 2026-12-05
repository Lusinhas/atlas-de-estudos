import { deviceFor, type Profile, selectProfile } from "../../state";
import { createPhrase, phraseKeys } from "../cipher";
import { addDevice, createVault, vaultStatus } from "../transport";

export async function connect(name: string, existingPhrase?: string) {
  const phrase = existingPhrase?.trim() ?? (await createPhrase());
  const [keys, device] = await Promise.all([phraseKeys(phrase), deviceFor(name)]);

  if (existingPhrase) {
    const vault = await vaultStatus(keys);

    if (vault.vaultId !== keys.vaultId || vault.deletedAt) {
      throw new Error("O cofre informado não está disponível.");
    }

    const registered = await addDevice(keys, device);

    if (registered.device?.id !== device.id) {
      throw new Error("A API não confirmou o vínculo deste aparelho.");
    }
  } else {
    const created = await createVault(keys, device);

    if (!created.created || created.deletedAt || created.vaultId !== keys.vaultId) {
      throw new Error("A API não confirmou a criação de um cofre novo.");
    }
  }

  const profile: Profile = { vaultId: keys.vaultId, device, phrase, cursor: null };
  await selectProfile(profile, !existingPhrase);

  return profile;
}
