import { body, type Context, deny, Failure, first, invalid } from "../../runtime";
import { type Account, audit, origin } from "./access";
import { issue } from "./login";
import { verify } from "./password";

export * from "./access";
export { logout } from "./login";
export { renew, rotate } from "./rotation";

export async function login(ctx: Context) {
  origin(ctx);

  const data = await body(ctx.request, 8192);
  const name = data.usuario ?? data.username;
  const pass = data.senha ?? data.password;

  if (typeof name !== "string" || name.length > 160 || typeof pass !== "string") {
    invalid();
  }

  const db = ctx.env.DB;
  const ip = ctx.request.headers.get("cf-connecting-ip") ?? "";
  const failures = await first(
    db,
    `SELECT count(*) AS n FROM admin_audit_log
    WHERE action='login_failed' AND created_at>? AND (resource_id=? OR ip=?)`,
    new Date(Date.now() - 15 * 60_000).toISOString(),
    name,
    ip,
  );

  if (Number(failures?.n) >= 10) {
    throw new Failure(429, "RATE_LIMIT", "Aguarde para tentar novamente.");
  }

  const user = await first<Account & { password_hash: string }>(
    db,
    `SELECT id,username,password_hash FROM admin_users
    WHERE username=? AND disabled=0`,
    name,
  );

  if (!user || !verify(pass, user.password_hash)) {
    await audit(ctx, null, "login_failed", "session", name).run();
    deny();
  }

  return issue(ctx, user, { kind: "login", expected: user.password_hash });
}
