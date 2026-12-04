import { passwordHash } from "../../src/admin/session/password";
import { type Client, confirm, origin } from "./client";

export async function login(client: Client) {
  const username = "editora";
  const password = "frase exclusiva do teste administrativo";
  const hash = passwordHash(password);

  await client.env.DB.prepare(`
      INSERT INTO admin_users(id,username,password_hash,created_at)
    VALUES(?,?,?,?)`)
    .bind(crypto.randomUUID(), username, hash, new Date().toISOString())
    .run();

  client.headers.set("origin", origin);
  const response = await client.call("admin/login", "POST", {
    usuario: username,
    senha: password,
  });
  confirm(response.status === 200, "Login Argon2id");
  const tokens = (await response.json()) as { csrfToken: string };

  const cookie = response.headers
    .getSetCookie()
    .map((item) => item.split(";")[0])
    .join("; ");
  client.headers.set("cookie", cookie);
  client.headers.set("x-csrf-token", tokens.csrfToken);

  return tokens.csrfToken;
}
