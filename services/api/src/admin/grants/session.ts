export type SessionGrant =
  | { kind: "login"; expected: string }
  | { kind: "renew"; previous: string }
  | { kind: "password"; previous: string; expected: string; replacement: string };

export interface SessionToken {
  id: string;
  hash: string;
  csrf: string;
  created: string;
  expires: string;
}

export function open(
  db: D1Database,
  admin: string,
  grant: SessionGrant,
  token: SessionToken,
) {
  const filters = ["u.id=?", "u.disabled=0"];
  const values = [admin];

  if (grant.kind !== "renew") {
    filters.push("u.password_hash=?");
    values.push(grant.expected);
  }

  if (grant.kind !== "login") {
    filters.push(`EXISTS(SELECT 1 FROM admin_sessions s
      WHERE s.id=? AND s.admin_id=u.id AND s.revoked_at IS NULL
      AND s.expires_at>strftime('%Y-%m-%dT%H:%M:%fZ','now'))`);
    values.push(grant.previous);
  }

  return db
    .prepare(`INSERT INTO admin_sessions(id,admin_id,token_hash,csrf_hash,
    created_at,expires_at,last_used_at) SELECT ?,u.id,?,?,?,?,?
    FROM admin_users u WHERE ${filters.join(" AND ")}`)
    .bind(
      token.id,
      token.hash,
      token.csrf,
      token.created,
      token.expires,
      token.created,
      ...values,
    );
}

export function revoke(
  db: D1Database,
  admin: string,
  grant: Exclude<SessionGrant, { kind: "login" }>,
  token: SessionToken,
) {
  const scope = grant.kind === "password" ? "admin_id=?" : "id=?";
  const target = grant.kind === "password" ? admin : grant.previous;

  return db
    .prepare(`UPDATE admin_sessions SET revoked_at=?
    WHERE ${scope} AND id<>? AND revoked_at IS NULL
    AND EXISTS (SELECT 1 FROM admin_sessions WHERE id=?)`)
    .bind(token.created, target, token.id, token.id);
}
