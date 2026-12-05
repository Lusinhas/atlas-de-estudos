import { randomBytes } from "node:crypto";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { wrangler } from "../release/command";
import { configFor, location } from "./config";

function literal(value: string) {
  return `'${value.replaceAll("'", "''")}'`;
}

export async function provision() {
  const username = (Bun.env.ATLAS_ADMIN_USER || "editor").trim();

  if (!username || username.length > 64 || /[\p{C}]/u.test(username)) {
    throw new Error("Informe um nome editorial de até 64 caracteres.");
  }

  const password = randomBytes(24).toString("base64url");
  const hash = await Bun.password.hash(password, {
    algorithm: "argon2id",
    memoryCost: 19456,
    timeCost: 2,
  });
  const fields = [crypto.randomUUID(), username, hash, new Date().toISOString()];
  const sql = `INSERT INTO admin_users(id, username, password_hash, created_at)
    VALUES (${fields.map(literal).join(", ")});`;
  const temporary = await mkdtemp(join(tmpdir(), "atlas-account-"));

  try {
    const path = join(temporary, "account.sql");
    await writeFile(path, sql, { mode: 0o600 });
    await localDatabase(["execute", "DB", "--file", path]);
    console.log(`Conta editorial local: ${username}\nSenha: ${password}`);
  } finally {
    await rm(temporary, { recursive: true, force: true });
  }
}

export async function localDatabase(command: string[]) {
  const { state } = location();
  const { path } = await configFor("backend");
  await wrangler([
    "d1",
    ...command,
    "--config",
    path,
    "--local",
    "--persist-to",
    state,
  ]);
}
