import {
  deriveVaultCredentials,
  formatSyncPhrase,
  generateVaultKey,
  parseSyncPhrase,
} from "@atlas/core";
import { type Database, localDevice, Records, storedVault } from "../../local";
import { verifyVault } from "../exchange";
import { RemoteVault } from "../network";

export async function unlock(db: Database) {
  const vault = await storedVault(db);

  if (!vault) {
    throw new Error("Conecte este aparelho a um cofre.");
  }

  const credentials = await deriveVaultCredentials(await parseSyncPhrase(vault.phrase));

  verifyVault(vault.vaultId, credentials.vaultId);

  const device = await localDevice(db);

  return {
    credentials,
    device,
    db,
    records: new Records(db, vault.vaultId),
    remote: new RemoteVault(credentials),
  };
}

export async function prepare(input?: string) {
  const material =
    input === undefined ? generateVaultKey() : await parseSyncPhrase(input);

  const [phrase, credentials] = await Promise.all([
    formatSyncPhrase(material),
    deriveVaultCredentials(material),
  ]);

  return { phrase, credentials };
}
