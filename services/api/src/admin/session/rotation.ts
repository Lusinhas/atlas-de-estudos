import { body, type Context, deny, first, invalid } from "../../runtime";
import type { Session } from "./access";
import { issue } from "./login";
import { passwordHash, verify } from "./password";

export function renew(ctx: Context, user: Session) {
  return issue(ctx, user, { kind: "renew", previous: user.sessionId });
}

export async function rotate(ctx: Context, user: Session) {
  const data = await body(ctx.request, 8192);
  const current = data.senhaAtual ?? data.currentPassword;
  const next = data.novaSenha ?? data.newPassword;

  if (
    typeof current !== "string" ||
    typeof next !== "string" ||
    next.length < 12 ||
    next.length > 512
  ) {
    invalid();
  }

  const db = ctx.env.DB;
  const stored = await first<{ password_hash: string }>(
    db,
    "SELECT password_hash FROM admin_users WHERE id=?",
    user.id,
  );

  if (!stored || !verify(current, stored.password_hash)) {
    deny();
  }

  return issue(ctx, user, {
    kind: "password",
    expected: stored.password_hash,
    replacement: passwordHash(next),
    previous: user.sessionId,
  });
}
