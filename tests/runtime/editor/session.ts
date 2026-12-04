import type { Service } from "../checks";

interface Prepared {
  bind(...values: string[]): Prepared;
}

export interface Database {
  prepare(sql: string): Prepared;
  batch(queries: Prepared[]): Promise<unknown>;
}

export async function session(db: Database, site: Service) {
  const id = crypto.randomUUID();
  const secret = crypto.randomUUID();
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(secret),
  );
  const hash = Array.from(new Uint8Array(digest), (part) =>
    part.toString(16).padStart(2, "0"),
  ).join("");
  const now = new Date().toISOString();
  const expiry = new Date(Date.now() + 60_000).toISOString();
  await db.batch([
    db
      .prepare("INSERT INTO admin_users(id,username,created_at) VALUES(?,?,?)")
      .bind(id, "editor-fixture", now),
    db
      .prepare(`INSERT INTO admin_sessions
      (id,admin_id,token_hash,csrf_hash,created_at,expires_at,last_used_at)
      VALUES (?,?,?,?,?,?,?)`)
      .bind(id, id, hash, "", now, expiry, now),
  ]);

  const authenticated: Service = {
    fetch(url, init) {
      const headers = new Headers(init?.headers);
      headers.set("cookie", `atlas_admin_session=${secret}`);

      return site.fetch(url, { ...init, headers });
    },
  };

  return {
    authenticated,
    close: () =>
      db.batch([
        db.prepare("DELETE FROM admin_sessions WHERE id=?").bind(id),
        db.prepare("DELETE FROM admin_users WHERE id=?").bind(id),
      ]),
  };
}
