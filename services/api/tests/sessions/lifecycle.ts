import { type Client, confirm } from "../fixtures";

export async function renewal(client: Client) {
  const route = "admin/session/rotate";
  const results = await Promise.all([
    client.call(route, "POST"),
    client.call(route, "POST"),
  ]);
  const live = results.find((response) => response.ok);

  confirm(live && results.some((result) => result.status === 401), "Renovação única");
  await client.json("admin/me", "GET", undefined, 401);
  await remember(client, live);
  await client.json("admin/me");
}

export async function rotation(client: Client) {
  const { admin } = await client.json("admin/me");
  const data = {
    senhaAtual: "frase exclusiva do teste administrativo",
    novaSenha: "frase revisada do teste administrativo",
  };
  const changed = await client.call("admin/password", "POST", data);

  confirm(changed.ok, "Alteração de senha");
  await client.json("admin/me", "GET", undefined, 401);
  await remember(client, changed);
  const active = await client.json("admin/me");

  confirm(JSON.stringify(admin) === JSON.stringify(active.admin), "Titular preservado");
}

async function remember(client: Client, response: Response) {
  const credentials = await response.json<{ csrfToken: string }>();
  const cookies = response.headers.getSetCookie().map((v) => v.split(";")[0]);
  client.headers.set("cookie", cookies.join("; "));
  client.headers.set("x-csrf-token", credentials.csrfToken);
}
