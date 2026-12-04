import assert from "node:assert/strict";

import { origin } from "../../../index";
import type { Service } from "../../checks";
import type { Database } from "../../editor";

const username = "edicao-integracao";
const password = "senha de uso exclusivo da integração local";
const encoded =
  "$argon2id$v=19$m=19456,t=2,p=1$uFmw5F03VEjSxcP3P2PWPB2ebqLK1vMC3Zt4hctEw40$jcqFlOfQIKsRdIcKb8VLcPY31QF2epRMG10io9RHdEg";

export async function login(site: Service, db: Database) {
  const id = crypto.randomUUID();
  await db.batch([
    db
      .prepare(
        "INSERT INTO admin_users(id,username,password_hash,created_at) VALUES(?,?,?,?)",
      )
      .bind(id, username, encoded, new Date().toISOString()),
  ]);
  const response = await post(site, "/admin/login", {
    usuario: username,
    senha: password,
  });
  assert.equal(response.status, 200, "login pelo Worker web");
  const { csrfToken } = await response.json();
  const cookie = response.headers
    .getSetCookie()
    .map((value) => value.split(";")[0])
    .join("; ");
  assert.ok(cookie.includes("atlas_admin_session="));
  assert.equal(typeof csrfToken, "string");

  return { cookie, "x-csrf-token": csrfToken };
}

export function post(
  site: Service,
  path: string,
  payload: unknown,
  headers?: HeadersInit,
) {
  const options = new Headers(headers);
  options.set("content-type", "application/json");
  options.set("origin", origin);

  return site.fetch(`${origin}/api${path}`, {
    method: "POST",
    headers: options,
    body: JSON.stringify(payload),
  });
}
