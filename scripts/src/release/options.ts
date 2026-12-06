const workers = /^[a-z][a-z0-9-]{0,61}[a-z0-9]$/;
const database = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const buckets = /^[a-z0-9](?:[a-z0-9-]{1,61})[a-z0-9]$/;

function setting(names: string[], allowed: RegExp) {
  const value = names.map((name) => Bun.env[name]?.trim()).find(Boolean);

  if (!value || !allowed.test(value)) {
    throw new Error(`Confira a variável ${names[0]} no ambiente de publicação.`);
  }

  return value;
}

export function target() {
  const backend = setting(
    ["ATLAS_BACKEND_WORKER", "API_WORKER_NAME", "ATLAS_API_WORKER"],
    workers,
  );
  const frontend = setting(
    ["ATLAS_FRONTEND_WORKER", "WEB_WORKER_NAME", "ATLAS_WEB_WORKER"],
    workers,
  );

  if (backend === frontend) {
    throw new Error("Configure dois nomes de Workers distintos.");
  }

  const domain = Bun.env.WEB_DOMAIN?.trim();
  const origin =
    domain && new URL(domain.includes("://") ? domain : `https://${domain}`);

  if (origin && (origin.protocol !== "https:" || origin.href !== `${origin.origin}/`)) {
    throw new Error("WEB_DOMAIN precisa identificar a origem HTTPS do frontend.");
  }

  return {
    backend,
    frontend,
    origin: origin ? origin.origin : undefined,
    database: setting(["ATLAS_D1_ID", "D1_DATABASE_ID"], database),
    bucket: setting(["ATLAS_R2_BUCKET", "R2_BUCKET"], buckets),
  };
}
