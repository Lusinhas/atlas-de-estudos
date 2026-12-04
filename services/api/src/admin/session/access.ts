import { type Context, deny, digest, Failure, first, now } from "../../runtime";

export interface Account {
  id: string;
  username: string;
}

export interface Session extends Account {
  sessionId: string;
  expiresAt: string;
  csrfHash: string;
}

export function cookie(ctx: Context, name: string) {
  const cookies = ctx.request.headers.get("cookie")?.split(";") ?? [];
  const item = cookies
    .map((value) => value.trim())
    .find((value) => value.startsWith(`${name}=`));

  return item?.slice(name.length + 1) ?? "";
}

export function origin(ctx: Context) {
  const origin = ctx.request.headers.get("origin");
  const allowed = new URL(ctx.request.url).origin;

  if (!origin || (origin !== allowed && origin !== ctx.env.WEB_ORIGIN)) {
    throw new Failure(403, "FORBIDDEN", "Origem não autorizada.");
  }
}

export async function principal(ctx: Context) {
  const session = cookie(ctx, "atlas_admin_session");

  if (!session) {
    deny();
  }

  const found = await first<Session>(
    ctx.env.DB,
    `
    SELECT u.id,u.username,s.id AS sessionId,s.expires_at AS expiresAt,
      s.csrf_hash AS csrfHash
    FROM admin_sessions s JOIN admin_users u ON u.id=s.admin_id
    WHERE s.token_hash=? AND s.expires_at>? AND s.revoked_at IS NULL
      AND u.disabled=0
  `,
    await digest(session),
    now(),
  );

  if (!found) {
    deny();
  }

  if (ctx.request.method !== "GET") {
    origin(ctx);
    const token = ctx.request.headers.get("x-csrf-token") ?? "";

    if (
      !token ||
      token !== cookie(ctx, "atlas_admin_csrf") ||
      (await digest(token)) !== found.csrfHash
    ) {
      throw new Failure(403, "CSRF", "Autorização da sessão inválida.");
    }
  }

  return found;
}

export function audit(
  ctx: Context,
  admin: string | null,
  action: string,
  resource: string,
  id: string | null,
  condition?: "changed" | { sessionId: string },
) {
  const issuedSession = typeof condition === "object" ? condition.sessionId : undefined;
  const guard =
    condition === "changed"
      ? "WHERE changes()=1"
      : issuedSession
        ? "WHERE EXISTS (SELECT 1 FROM admin_sessions WHERE id=?)"
        : "";

  return ctx.env.DB.prepare(`
    INSERT INTO admin_audit_log(id,admin_id,action,resource_type,resource_id,
      metadata,ip,request_id,created_at) SELECT ?,?,?,?,?,'{}',?,?,? ${guard}
  `).bind(
    crypto.randomUUID(),
    admin,
    action,
    resource,
    id,
    ctx.request.headers.get("cf-connecting-ip"),
    crypto.randomUUID(),
    now(),
    ...(issuedSession ? [issuedSession] : []),
  );
}
