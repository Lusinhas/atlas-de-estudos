import { CloudflareAlerts } from "./client";
import { destination, hostname, installation } from "./options";
import { plan } from "./plan";

export async function alerts(action: "alerts" | "alerts-plan", env = Bun.env) {
  const site = installation(env);

  if (action === "alerts-plan") {
    console.log(plan(site, hostname(env.WEB_DOMAIN)));
    return;
  }

  const settings = destination(env);
  const client = new CloudflareAlerts(site.account, settings.token);
  const state = await prepare(client, site.name, settings.url, settings.secret);
  console.log(`Destino ${site.name} ${state}. Associe-o aos monitores em Alerts.`);
}

export async function prepare(
  client: CloudflareAlerts,
  name: string,
  url: string,
  secret?: string,
) {
  if (await registered(client, name, url)) {
    return "já cadastrado. A Cloudflare não devolve o segredo para conferência";
  }

  await client.create(name, url, secret);
  if (!(await registered(client, name, url))) {
    throw new Error(
      "A criação ainda não foi confirmada. Confira Alerts > Destinations antes de repetir.",
    );
  }

  return "criado";
}

async function registered(client: CloudflareAlerts, name: string, url: string) {
  const matches = (await client.list()).filter(
    (item) => item.name === name || item.url === url,
  );

  if (matches.length === 0) {
    return false;
  }

  if (matches.length !== 1 || matches[0].name !== name || matches[0].url !== url) {
    throw new Error(
      "Há um destino com o mesmo nome ou URL. Confira a associação no painel da Cloudflare.",
    );
  }

  return true;
}
