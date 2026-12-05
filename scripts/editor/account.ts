import { execFileSync } from "node:child_process";
import { argon2, randomBytes, randomUUID } from "node:crypto";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { promisify } from "node:util";

export async function provision(state: string) {
  const username = (process.env.ATLAS_ADMIN_USER ?? "editor").trim().toLowerCase();
  if (!/^[a-z0-9._-]{3,64}$/.test(username)) {
    throw new Error("Use um nome editorial de 3 a 64 letras, números ou ._-.");
  }

  const password = randomBytes(24).toString("base64url");
  const salt = randomBytes(16);
  const secret = await promisify(argon2)("argon2id", {
    message: password,
    nonce: salt,
    memory: 19456,
    passes: 2,
    parallelism: 1,
    tagLength: 32,
  });

  const encode = (buffer: Buffer) => buffer.toString("base64").replace(/=+$/, "");
  const hash = [
    "",
    "argon2id",
    "v=19",
    "m=19456,t=2,p=1",
    encode(salt),
    encode(secret),
  ];
  const temporary = await mkdtemp(join(tmpdir(), "atlas-admin-"));

  try {
    const file = join(temporary, "account.sql");
    const fields = "id,username,password_hash,created_at";
    const values = [
      randomUUID(),
      username,
      hash.join("$"),
      new Date().toISOString(),
    ].map((value) => "'" + value.replaceAll("'", "''") + "'");

    await writeFile(
      file,
      "INSERT INTO admin_users (" + fields + ") VALUES (" + values.join(",") + ");",
      { mode: 0o600 },
    );

    execFileSync(
      process.execPath,
      [
        "services/web/node_modules/wrangler/bin/wrangler.js",
        "d1",
        "execute",
        "DB",
        "--config",
        "services/api/wrangler.jsonc",
        "--local",
        "--persist-to",
        resolve(state),
        "--file",
        file,
      ],
      { stdio: "inherit" },
    );

    process.stdout.write("Usuário local: " + username + "\nSenha: " + password + "\n");
  } finally {
    await rm(temporary, { recursive: true, force: true });
  }
}
