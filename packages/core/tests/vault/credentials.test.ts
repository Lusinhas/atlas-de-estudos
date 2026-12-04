import { expect, test } from "bun:test";
import {
  createDeviceId,
  deriveVaultCredentials,
  formatSyncPhrase,
  generateVaultKey,
  parseSyncPhrase,
  vaultCreateSchema,
} from "../../src";
import { authHash, authToken, master, phrase, recordsHex, vaultId } from "./vector";

test("a chave de 256 bits recupera a identidade e as credenciais ATLAS1", async () => {
  const credentials = await deriveVaultCredentials(master);

  expect(credentials.vaultId).toBe(vaultId);
  expect(credentials.authHash).toBe(authHash);
  expect(credentials.authToken).toBe(authToken);
  expect(Buffer.from(credentials.recordsKey).toString("hex")).toBe(recordsHex);
});

test("a frase aceita grupos, caixa e letras ambíguas do alfabeto", async () => {
  expect(await formatSyncPhrase(master)).toBe(phrase);

  const compact = phrase.slice(7).toLowerCase().replaceAll("-", "").replace("0", "o");
  expect(await parseSyncPhrase(compact)).toEqual(master);
  expect(await parseSyncPhrase(`  ${phrase}  `)).toEqual(master);
});

test("uma frase alterada ou incompleta falha antes de recuperar o cofre", async () => {
  const corrupt = phrase.replace("ZZYFK", "Z0YFK");

  await expect(parseSyncPhrase(corrupt)).rejects.toThrow();
  await expect(parseSyncPhrase(phrase.slice(0, -1))).rejects.toThrow();
  await expect(formatSyncPhrase(new Uint8Array(31))).rejects.toThrow();
});

test("cada novo cofre tem uma identidade e um aparelho válidos", async () => {
  const first = generateVaultKey();
  const second = generateVaultKey();
  expect(first).toHaveLength(32);
  expect(first).not.toEqual(second);

  const generated = await deriveVaultCredentials(first);
  expect(
    vaultCreateSchema.safeParse({
      ...generated,
      device: { id: createDeviceId(), name: "Meu aparelho" },
    }).success,
  ).toBe(true);
});
