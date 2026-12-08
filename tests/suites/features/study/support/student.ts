import { createHash, randomBytes } from "node:crypto";
import type { Page } from "@playwright/test";
import type { fixture } from "~/platform/hosting";

type Site = Awaited<ReturnType<typeof fixture>>;

export async function enrol(page: Page, site: Site) {
  const db = await site.host.getD1Database("DB", "atlas-backend");
  const id = crypto.randomUUID();
  const token = randomBytes(32).toString("hex");
  const digest = createHash("sha256").update(token).digest("hex");

  await db.batch([
    db
      .prepare(
        "INSERT INTO student_users(id,email,password_hash,email_verified) VALUES(?,?,?,1)",
      )
      .bind(id, `${id}@example.test`, "sem-senha"),
    db
      .prepare(`
        INSERT INTO student_sessions(token_hash,student_id,level,expires_at)
        VALUES(?,?,'full',unixepoch()+3600)
      `)
      .bind(digest, id),
  ]);
  await page.context().addCookies([
    {
      name: "atlas_student_session",
      value: token,
      url: site.origin,
      httpOnly: true,
      sameSite: "Lax",
    },
  ]);
}
