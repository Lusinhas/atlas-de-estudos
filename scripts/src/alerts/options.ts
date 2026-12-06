import { createHash } from "node:crypto";

type Environment = Record<string, string | undefined>;

const worker = /^[a-z][a-z0-9-]{0,61}[a-z0-9]$/;
const label = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

export function installation(env: Environment) {
  const account = env.CLOUDFLARE_ACCOUNT_ID ?? "";
  const frontend = env.ATLAS_FRONTEND_WORKER ?? "";
  const backend = env.ATLAS_BACKEND_WORKER ?? "";

  if (!/^[a-f0-9]{32}$/i.test(account)) {
    throw new Error("Confira CLOUDFLARE_ACCOUNT_ID.");
  }

  if (!worker.test(frontend) || !worker.test(backend) || frontend === backend) {
    throw new Error(
      "Informe nomes distintos em ATLAS_FRONTEND_WORKER e ATLAS_BACKEND_WORKER.",
    );
  }

  const identity = createHash("sha256")
    .update([frontend, backend].join("/"))
    .digest("hex");
  return {
    account,
    frontend,
    backend,
    name: `atlas-${frontend}-${identity.slice(0, 12)}`,
  };
}

export function hostname(value: string | undefined) {
  const uri = https(
    value?.includes("://") ? value : `https://${value ?? ""}`,
    "WEB_DOMAIN",
  );

  if (uri.href !== `${uri.origin}/`) {
    throw new Error("WEB_DOMAIN deve conter somente a origem HTTPS do Atlas.");
  }

  return uri.hostname;
}

export function destination(env: Environment) {
  const token = env.CLOUDFLARE_ALERTS_TOKEN ?? "";
  const secret = env.ATLAS_ALERTS_WEBHOOK_SECRET;
  if (!token || !/^[!-~]+$/.test(token)) {
    throw new Error(
      "Confira CLOUDFLARE_ALERTS_TOKEN e a permissão Notifications Write.",
    );
  }

  if (
    secret &&
    Array.from(secret).some(
      (char) => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127,
    )
  ) {
    throw new Error("ATLAS_ALERTS_WEBHOOK_SECRET não pode conter quebras de linha.");
  }

  return {
    token,
    url: https(env.ATLAS_ALERTS_WEBHOOK_URL, "ATLAS_ALERTS_WEBHOOK_URL").href,
    secret: secret || undefined,
  };
}

function https(value: string | undefined, key: string) {
  const url = value && URL.canParse(value) ? new URL(value) : null;
  if (
    url?.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.hash ||
    url.port ||
    !/\.[a-z][a-z0-9-]*$/.test(url.hostname) ||
    url.hostname.length > 253 ||
    !url.hostname.split(".").every((part) => label.test(part)) ||
    /(?:^|\.)(?:localhost|local|internal|home\.arpa)$/.test(url.hostname)
  ) {
    throw new Error(`Confira ${key}: use HTTPS em um domínio público, na porta 443.`);
  }

  return url;
}
