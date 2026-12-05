import { createCipheriv, createHash, randomBytes } from "node:crypto";

import type { Miniflare } from "@scripts/node_modules/miniflare";

export async function recovery(host: Miniflare, email: string, key: string) {
  const db = await host.getD1Database("DB", "atlas-backend");
  const row = await db
    .prepare("SELECT id FROM student_users WHERE email=?")
    .bind(email)
    .first<{ id: string }>();

  if (!row) {
    throw new Error("A conta da fixture de recuperação não foi encontrada.");
  }

  const secret = randomBytes(20);
  const codes = { active: token(), sibling: token(), expired: token() };
  const insert = db.prepare(`INSERT INTO student_password_resets
    (token_hash,student_id,expires_at) VALUES (?,?,unixepoch()+?)`);

  await db.batch([
    db
      .prepare(
        "UPDATE student_totp SET encrypted_secret=?,last_tick=-1 WHERE student_id=?",
      )
      .bind(seal(key, row.id, secret), row.id),
    db
      .prepare(
        "INSERT INTO student_passkeys(id,student_id,label,credential) VALUES (?,?,?,?)",
      )
      .bind(
        randomBytes(32).toString("base64url"),
        row.id,
        "Autenticador sintético",
        "{}",
      ),
    insert.bind(digest(codes.active), row.id, 900),
    insert.bind(digest(codes.sibling), row.id, 900),
    insert.bind(digest(codes.expired), row.id, -60),
  ]);

  return { ...codes, totpSecret: secret.toString("hex") };
}

function token() {
  return randomBytes(32).toString("hex");
}

function digest(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

function seal(key: string, student: string, secret: Uint8Array) {
  const nonce = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", Buffer.from(key, "hex"), nonce);
  cipher.setAAD(Buffer.from(`atlas:student:totp:v1:${student}`));

  return Buffer.concat([
    nonce,
    cipher.update(secret),
    cipher.final(),
    cipher.getAuthTag(),
  ]).toString("hex");
}
