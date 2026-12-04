import {
  attach,
  type Database,
  localDevice,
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
