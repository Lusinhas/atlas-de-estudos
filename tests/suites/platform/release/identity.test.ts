import { expect, test } from "bun:test";
import { mkdtemp, readdir, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { localKey } from "@scripts/local/key";
import { sender } from "@scripts/release/sender";

test("reutiliza a chave local sem arquivos provisórios em inicializações concorrentes", async () => {
  const folder = await mkdtemp(join(tmpdir(), "atlas-identity-"));

  try {
    const keys = await Promise.all(Array.from({ length: 4 }, () => localKey(folder)));
    expect(new Set(keys).size).toBe(1);
    expect(keys[0]).toMatch(/^[0-9a-f]{64}$/);
    expect((await stat(join(folder, "student-mfa.key"))).mode & 0o777).toBe(0o600);
    expect(await readdir(folder)).toEqual(["student-mfa.key"]);
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
});

test("normaliza um único remetente e rejeita formatos que o Worker recusaria", () => {
  expect(sender("")).toEqual({});
  expect(sender("Confirmacao@Atlas.Example.org")).toEqual({
    address: "confirmacao@atlas.example.org",
    binding: {
      name: "STUDENT_EMAIL",
      allowed_sender_addresses: ["confirmacao@atlas.example.org"],
    },
  });

  for (const address of [
    "a..b@atlas.example.org",
    "a@-atlas.example.org",
    "e@exemplo",
  ]) {
    expect(() => sender(address)).toThrow("STUDENT_EMAIL_FROM");
  }
});
