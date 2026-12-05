import { expect, test } from "bun:test";
import { createHash } from "node:crypto";
import {
  createDeviceId,
  deriveVaultCredentials,
  formatSyncPhrase,
  generateVaultKey,
  parseSyncPhrase,
  vaultCreateSchema,
} from "../../src";
import {
  atlasTwoPhrase,
  authHash,
  master,
  phrase,
  recordsHex,
  vaultId,
} from "./vector";

test("a chave de 256 bits recupera a identidade e as credenciais ATLAS1", async () => {
  const credentials = await deriveVaultCredentials(master);

  expect(credentials.vaultId).toBe(vaultId);
  expect(credentials.authHash).toBe(authHash);
  expect(credentials.authToken).toMatch(/^[A-Za-z0-9_-]{43}$/);
  expect(createHash("sha256").update(credentials.authToken).digest("hex")).toBe(
    authHash,
  );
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

test("ATLAS2 recupera a mesma chave e credenciais que ATLAS1", async () => {
  const secret = await parseSyncPhrase(atlasTwoPhrase);
  const compact = atlasTwoPhrase.toLowerCase().replaceAll("-", "").replace("0", "o");

  expect(secret).toEqual(master);
  expect(await parseSyncPhrase(compact)).toEqual(master);
  expect(await deriveVaultCredentials(secret)).toEqual(
    await deriveVaultCredentials(master),
  );
  expect(await formatSyncPhrase(secret)).toBe(phrase);
});

test("ATLAS2 rejeita checksum, preenchimento e separadores inválidos", async () => {
  const compact = atlasTwoPhrase.replaceAll("-", "");
  const wrongPadding = `${compact.slice(0, 57)}1${compact.slice(58)}`;

  await expect(parseSyncPhrase(`${compact.slice(0, -1)}E`)).rejects.toThrow();
  await expect(parseSyncPhrase(wrongPadding)).rejects.toThrow();
  await expect(parseSyncPhrase(atlasTwoPhrase.replace("-", "."))).rejects.toThrow();
  await expect(parseSyncPhrase(compact.slice(0, -1))).rejects.toThrow();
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
