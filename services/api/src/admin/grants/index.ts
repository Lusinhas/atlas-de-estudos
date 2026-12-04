import { type Context, deny } from "../../runtime";
import { audit } from "../session/access";
import { open, revoke, type SessionGrant, type SessionToken } from "./session";

export type { SessionGrant } from "./session";

export async function saveGrant(
  ctx: Context,
  admin: string,
  grant: SessionGrant,
  token: SessionToken,
) {
  const db = ctx.env.DB;
  const issued = "EXISTS (SELECT 1 FROM admin_sessions WHERE id=?)";
  const replacement = grant.kind === "password" ? grant.replacement : null;
  const statements = [
    open(db, admin, grant, token),
    db
      .prepare(`UPDATE admin_users SET last_login_at=?,
      password_hash=coalesce(?,password_hash) WHERE id=? AND ${issued}`)
      .bind(token.created, replacement, admin, token.id),
  ];

  if (grant.kind !== "login") {
    statements.push(revoke(db, admin, grant, token));
  }

  if (grant.kind !== "renew") {
    statements.push(
      audit(ctx, admin, grant.kind, "session", null, { sessionId: token.id }),
    );
  }

  const [created] = await db.batch(statements);

  if (!created?.meta.changes) {
    deny();
  }
}
