import { createHash, randomBytes } from "node:crypto";

import type { Miniflare } from "@scripts/node_modules/miniflare";

export async function recovery(host: Miniflare, email: string) {
  const db = await host.getD1Database("DB", "atlas-backend");
  const row = await db
    .prepare("SELECT id FROM student_users WHERE email=?")
    .bind(email)
    .first<{ id: string }>();

  if (!row) {
    throw new Error("A conta da fixture de recuperação não foi encontrada.");
  }

  const codes = { active: token(), sibling: token(), expired: token() };
  const insert = db.prepare(`INSERT INTO student_password_resets
    (token_hash,student_id,expires_at) VALUES (?,?,unixepoch()+?)`);

  await db.batch([
    insert.bind(digest(codes.active), row.id, 900),
    insert.bind(digest(codes.sibling), row.id, 900),
    insert.bind(digest(codes.expired), row.id, -60),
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
  ]);

  return codes;
}

function token() {
  return randomBytes(32).toString("hex");
}

function digest(value: string) {
  return createHash("sha256").update(value).digest("hex");
}
