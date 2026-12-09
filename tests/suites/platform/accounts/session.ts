import { createHash, randomBytes } from "node:crypto";

import type { BrowserContext, Page } from "@playwright/test";
import type { Miniflare } from "miniflare";

interface Host {
  host: Miniflare;
}

interface Origin {
  origin: string;
}

export interface Student {
  id: string;
  token: string;
  cookie: string;
}

export async function student(site: Host, id: string = crypto.randomUUID()) {
  const db = await site.host.getD1Database("DB", "atlas-backend");
  const token = randomBytes(32).toString("hex");
  const digest = createHash("sha256").update(token).digest("hex");

  await db.batch([
    db
      .prepare(`INSERT INTO student_users(id,email,password_hash,email_verified)
        VALUES(?,?,?,1)`)
      .bind(id, `${id}@example.invalid`, "sem-senha"),
    db
      .prepare(`INSERT INTO student_sessions(token_hash,student_id,level,expires_at)
        VALUES(?,?,'full',unixepoch()+3600)`)
      .bind(digest, id),
  ]);

  const cookie = `atlas_student_session=${token}`;

  return { id, token, cookie } satisfies Student;
}

export async function admit(context: BrowserContext, site: Origin, token: string) {
  await context.addCookies([
    {
      name: "atlas_student_session",
      value: token,
      url: site.origin,
      httpOnly: true,
      sameSite: "Lax",
    },
  ]);
}

export async function enrol(page: Page, site: Host & Origin) {
  const { token } = await student(site);

  await admit(page.context(), site, token);
}
