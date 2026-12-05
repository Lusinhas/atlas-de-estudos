import { expect, test } from "bun:test";
import { decryptSyncRecord, encryptedRecordSchema, encryptSyncRecord } from "../../src";
import { note, record, recordsHex, vaultId } from "./vector";

const access = { vaultId, recordsKey: Buffer.from(recordsHex, "hex") };

test("um registro ATLAS1 persistido abre com os bytes da chave derivada", async () => {
  const restored = await decryptSyncRecord({ ...access, record });

  expect(restored).toEqual(note);
});

test("a etiqueta GCM autentica todos os campos de identidade e a cifra", async () => {
  const attempts = [
    { collection: "essay" as const },
    { recordId: "p58" },
    { version: 5 },
    { updatedAt: "2024-04-09T20:10:01.000Z" },
    { deviceId: "aluno-outro" },
    { ciphertext: `X${record.ciphertext.slice(1)}` },
  ];

  for (const change of attempts) {
    const modified = { ...record, ...change };
    await expect(decryptSyncRecord({ ...access, record: modified })).rejects.toThrow();
  }

  const otherVault = { ...access, vaultId: `YY${vaultId.slice(2)}` };
  await expect(decryptSyncRecord({ ...otherVault, record })).rejects.toThrow();
});

test("duas gravações do mesmo conteúdo usam vetores independentes", async () => {
  const input = { ...access, ...record, value: note };
  const [first, second] = await Promise.all([
    encryptSyncRecord(input),
    encryptSyncRecord(input),
  ]);

  expect(first.iv).not.toBe(second.iv);
  expect(first.ciphertext).not.toBe(second.ciphertext);
  const transferred = encryptedRecordSchema.parse(JSON.parse(JSON.stringify(first)));
  expect(await decryptSyncRecord({ ...access, record: transferred })).toEqual(note);
});

test("uma redação em português atravessa vários segmentos da codificação", async () => {
  const value = "A ação começa na escola. 📝\n".repeat(1024);
  const encrypted = await encryptSyncRecord({ ...access, ...record, value });

  expect(encryptedRecordSchema.parse(encrypted)).toEqual(encrypted);
  expect(await decryptSyncRecord({ ...access, record: encrypted })).toBe(value);
});
