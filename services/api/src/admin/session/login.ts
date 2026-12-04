import { type Context, digest, json, now } from "../../runtime";
import { type SessionGrant, saveGrant } from "../grants";
import { type Account, audit, type Session } from "./access";

const duration = 8 * 60 * 60;

export async function issue(ctx: Context, user: Account, grant: SessionGrant) {
  const session = crypto.randomUUID() + crypto.randomUUID();
  const csrfToken = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + duration * 1000).toISOString();

  await saveGrant(ctx, user.id, grant, {
    id: crypto.randomUUID(),
    hash: await digest(session),
    csrf: await digest(csrfToken),
    created: now(),
    expires: expiresAt,
  });

  const admin = { id: user.id, username: user.username };

  return json(
    {
      admin,
      csrfToken,
      expiresAt,
      ...(grant.kind === "password" && { changed: true }),
    },
    200,
    cookies(ctx, session, csrfToken, duration),
  );
}

export async function logout(ctx: Context, user: Session) {
  const db = ctx.env.DB;
  await db.batch([
    db
      .prepare("UPDATE admin_sessions SET revoked_at=? WHERE id=?")
      .bind(now(), user.sessionId),
    audit(ctx, user.id, "logout", "session", user.sessionId),
  ]);

  return json({ loggedOut: true }, 200, cookies(ctx, "", "", 0));
}

function cookies(ctx: Context, session: string, csrf: string, age: number) {
  const headers = new Headers();
  const secure = new URL(ctx.request.url).protocol === "https:" ? "; Secure" : "";
  const attributes = `; Path=/; SameSite=Strict; Max-Age=${age}${secure}`;
  headers.append("Set-Cookie", `atlas_admin_session=${session}; HttpOnly${attributes}`);
  headers.append("Set-Cookie", `atlas_admin_csrf=${csrf}${attributes}`);

  return headers;
}
