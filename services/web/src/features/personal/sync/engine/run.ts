import { currentProfile, type Profile } from "../../state";
import { decrypt, phraseKeys, type VaultKeys } from "../cipher";
import { upload } from "../sending";
import { recordPull } from "../settlement";
import { pull, vaultStatus } from "../transport";

export async function syncNotebook(profile: Profile) {
  const work = () => synchronize(profile);

  return navigator.locks
    ? navigator.locks.request(`atlas-sync:${profile.vaultId}`, work)
    : work();
}

async function synchronize(profile: Profile) {
  const current = await currentProfile();

  if (
    !current ||
    current.vaultId !== profile.vaultId ||
    current.device.id !== profile.device.id
  ) {
    throw new Error("O vínculo do caderno mudou. Atualize a página e tente novamente.");
  }

  const keys = await phraseKeys(current.phrase);
  const vault = await vaultStatus(keys);

  if (!vault.devices.some((device) => device.id === current.device.id)) {
    throw new Error("Este aparelho não está vinculado ao cofre.");
  }

  await upload(current, keys);
  await download(current, keys);

  return vault;
}

async function download(profile: Profile, keys: VaultKeys) {
  let cursor = profile.cursor;
  let more = true;

  while (more) {
    const result = await pull(keys, cursor);

    if (
      result.vaultId !== profile.vaultId ||
      (result.hasMore && (!result.nextCursor || result.nextCursor === cursor))
    ) {
      throw new Error("Resposta de sincronização inconsistente.");
    }

    const entries = await Promise.all(
      result.records.map((record) => decrypt(record, keys)),
    );
    cursor = result.nextCursor ?? cursor;

    await recordPull(profile, entries, cursor);
    more = result.hasMore;
  }
}
