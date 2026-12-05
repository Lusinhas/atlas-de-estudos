import {
  attach,
  type Database,
  localDevice,
  rewriteProfile,
  storedVault,
  validName,
} from "../../local";
import { RemoteVault, register } from "../network";
import { prepare } from "./credentials";

export { unlink } from "../../local";

export async function connect(db: Database, label: string, input?: string) {
  const name = validName(label);

  if (await storedVault(db)) {
    throw new Error("Este aparelho já está conectado a um cofre.");
  }

  const { phrase, credentials } = await prepare(input);
  const { vaultId, authHash } = credentials;
  const device = { ...(await localDevice(db)), name };

  if (input === undefined) {
    await register(vaultId, authHash, device);
  } else {
    const remote = new RemoteVault(credentials);

    await remote.information();
    await remote.saveDevice(device);
  }

  await attach(db, device, vaultId, phrase);

  return phrase;
}

export async function recoverConnection(db: Database, source?: string) {
  if (await storedVault(db)) {
    throw new Error("Desconecte o cofre ativo antes de restaurar outro vínculo.");
  }

  const profile = await rewriteProfile(source);
  if (!profile) {
    throw new Error("Nenhum vínculo anterior foi encontrado neste navegador.");
  }

  const { phrase, credentials } = await prepare(profile.phrase);
  if (credentials.vaultId !== profile.vaultId) {
    throw new Error("Não foi possível confirmar o vínculo salvo neste navegador.");
  }

  const remote = new RemoteVault(credentials);
  await remote.membership(profile.device.id);
  await attach(db, profile.device, profile.vaultId, phrase);
}
