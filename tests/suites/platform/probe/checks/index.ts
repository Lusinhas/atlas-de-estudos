import { createHash, randomBytes } from "node:crypto";

import type { Miniflare } from "miniflare";

export async function forward(url: URL, request?: Request, cookie?: string) {
  const method = request?.method ?? "GET";
  const headers = new Headers();
  const session = cookie ?? request?.headers.get("cookie");
  let body: string | undefined;

  if (session) {
    headers.set("cookie", session);
  }

  if (request && method !== "GET") {
    headers.set("origin", url.origin);
    headers.set("content-type", "application/json");
    body = await request.text();
  }

  const source = await fetch(url, { method, headers, body, redirect: "error" });
  const reply = new Headers({
    "content-type": source.headers.get("content-type") ?? "",
  });

  for (const value of source.headers.getSetCookie()) {
    reply.append("set-cookie", value);
  }

  return new Response(source.body, { status: source.status, headers: reply });
}

export async function probeStudent(host: Miniflare) {
  const db = await host.getD1Database("DB", "atlas-backend");
  const id = crypto.randomUUID();
  const email = "sonda@example.invalid";
  const password = randomBytes(20).toString("hex");
  const token = randomBytes(32).toString("hex");
  const digest = createHash("sha256").update(token).digest("hex");
  const hash = await Bun.password.hash(password, {
    algorithm: "argon2id",
    memoryCost: 19456,
    timeCost: 2,
  });

  await db.batch([
    db
      .prepare(
        "INSERT INTO student_users(id,email,password_hash,email_verified) VALUES(?,?,?,1)",
      )
      .bind(id, email, hash),
    db
      .prepare(`INSERT INTO student_sessions(token_hash,student_id,level,expires_at)
        VALUES(?,?,'full',unixepoch()+600)`)
      .bind(digest, id),
  ]);

  return { email, password, cookie: `atlas_student_session=${token}` };
}
