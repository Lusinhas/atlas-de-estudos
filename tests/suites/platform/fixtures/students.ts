import { createHash, randomBytes } from "node:crypto";

import type { Miniflare } from "@scripts/node_modules/miniflare";
import { editor } from "./catalog";

function credential() {
  const value = randomBytes(32).toString("hex");
  const digest = createHash("sha256").update(value).digest("hex");

  return { value, digest };
}

export async function students(host: Miniflare, verifyEmail: boolean) {
  const db = await host.getD1Database("DB", "atlas-backend");
  const email = "estudante@example.invalid";
  const id = crypto.randomUUID();
  const expired = credential();
  const verification = credential();
  const session = credential();

  const staff =
    db.prepare(`INSERT INTO student_users(id,email,password_hash,email_verified,role)
    SELECT ?,?,password_hash,1,? FROM admin_users WHERE username=?`);
  const admin = "administrador@example.invalid";
  const publisher = "editor@example.invalid";
  const legacyHash = await Bun.password.hash("123456789012", {
    algorithm: "argon2id",
    memoryCost: 19456,
    timeCost: 2,
  });

  await db.batch([
    db
      .prepare(
        "INSERT INTO student_users(id,email,password_hash,email_verified) VALUES(?,?,?,1)",
      )
      .bind(crypto.randomUUID(), "legado@example.invalid", legacyHash),
    staff.bind(crypto.randomUUID(), admin, "admin", editor),
    staff.bind(crypto.randomUUID(), publisher, "editor", editor),
    db
      .prepare(`INSERT INTO student_users(id,email,password_hash)
        SELECT ?,?,password_hash FROM admin_users WHERE username=?`)
      .bind(id, email, editor),
    db
      .prepare(`INSERT INTO student_sessions(token_hash,student_id,level,expires_at)
        VALUES(?,?,'full',unixepoch()-60),(?,?,'full',unixepoch()+600)`)
      .bind(expired.digest, id, session.digest, id),
  ]);

  if (verifyEmail) {
    await db.batch([
      db.prepare(
        "UPDATE student_settings SET email_verification_required=1, registration_open=1 WHERE id=1",
      ),
      db
        .prepare(`INSERT INTO student_verifications(token_hash,student_id,expires_at)
          VALUES(?,?,unixepoch()+600)`)
        .bind(verification.digest, id),
    ]);
  } else {
    await db
      .prepare(`INSERT INTO student_totp(student_id,encrypted_secret,last_tick)
        VALUES(?,?,-1)`)
      .bind(id, randomBytes(32).toString("hex"))
      .run();
  }

  return {
    email,
    admin,
    publisher,
    expired: expired.value,
    session: session.value,
    verification: verification.value,
  };
}
