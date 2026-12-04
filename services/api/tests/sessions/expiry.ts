import { saveGrant } from "../../src/admin/grants";
import { type Context, Failure } from "../../src/runtime";
import { type Client, confirm, origin } from "../fixtures";

export async function expired(client: Client) {
  const db = client.env.DB;
  const prior = await db
    .prepare(`SELECT s.id,u.id AS admin,u.password_hash AS hash
    FROM admin_sessions s JOIN admin_users u ON u.id=s.admin_id
    WHERE s.revoked_at IS NULL`)
    .first<{ id: string; admin: string; hash: string }>();

  confirm(prior, "Uma sessão vigente");
  await db.batch([
    db
      .prepare("UPDATE admin_sessions SET expires_at='2000-01-01' WHERE id=?")
      .bind(prior.id),
    db
      .prepare("UPDATE admin_users SET last_login_at=NULL WHERE id=?")
      .bind(prior.admin),
  ]);
  const before = await state(client);
  const ctx: Context = {
    env: client.env,
    request: new Request(origin),
    path: [],
    query: new URLSearchParams(),
  };
  const time = new Date().toISOString();
  const token = {
    id: crypto.randomUUID(),
    hash: "fixture",
    csrf: "fixture",
    created: time,
    expires: time,
  };
  const attempt = {
    kind: "password" as const,
    expected: prior.hash,
    previous: prior.id,
    replacement: "fixture",
  };

  try {
    await saveGrant(ctx, prior.admin, attempt, token);
    throw new Error("Era esperada a recusa da sessão expirada");
  } catch (cause) {
    confirm(cause instanceof Failure && cause.status === 401, "Validade no commit");
  }

  confirm(
    (await state(client)) === before,
    "Senha, sessão, acesso e auditoria preservados",
  );
}

async function state(client: Client) {
  const { results } = await client.env.DB.prepare(`
    SELECT password_hash,last_login_at,(SELECT count(*) FROM admin_sessions) AS sessions,
      (SELECT count(*) FROM admin_audit_log) AS events FROM admin_users
  `).all();

  return JSON.stringify(results);
}
