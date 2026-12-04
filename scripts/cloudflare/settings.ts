import { loadRootEnv } from "../../packages/database/src/environment";

export type Service = "api" | "web";

export function settings(root: string, env: NodeJS.ProcessEnv) {
  loadRootEnv(root, env);

  const api = env.API_WORKER_NAME?.trim() || "atlas-vivo-api";
  const web = env.WEB_WORKER_NAME?.trim() || "atlas-vivo-web";

  if (api === web) {
    throw new Error("Use nomes diferentes para os Workers da API e do site.");
  }

  return {
    api,
    web,
    domain: hostname(env.WEB_DOMAIN?.trim()),
    account: env.CLOUDFLARE_ACCOUNT_ID?.trim() || undefined,
    database: env.D1_DATABASE_NAME?.trim() || "atlas-vivo",
    id: env.D1_DATABASE_ID?.trim() || undefined,
    bucket: bucketName(env),
  };
}

export function bucketName(env: NodeJS.ProcessEnv = process.env) {
  return env.R2_BUCKET?.trim() || "atlas-assets";
}

function hostname(input?: string) {
  if (!input) {
    return undefined;
  }

  const address = input.includes("://") ? input : `https://${input}`;
  const url = URL.parse(address);

  if (url?.protocol !== "https:" || url.origin + "/" !== url.href) {
    throw new Error(
      "WEB_DOMAIN deve conter um domínio HTTPS sem caminho ou parâmetros.",
    );
  }

  if (url.port || url.hostname.includes("*")) {
    throw new Error("WEB_DOMAIN deve ser o nome completo do domínio público.");
  }

  return url.hostname;
}
