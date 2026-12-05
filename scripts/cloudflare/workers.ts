import type { Service, settings } from "./settings";

type Settings = ReturnType<typeof settings>;

export function worker(service: Service, config: Settings) {
  const common = {
    name: config[service],
    account_id: config.account,
    compatibility_date: "2026-11-27",
    compatibility_flags: ["nodejs_compat"],
    preview_urls: false,
    secrets: { required: [] },
    observability: { enabled: true },
  };

  return service === "api"
    ? { ...common, ...backend(config) }
    : { ...common, ...frontend(config) };
}

function backend(config: Settings) {
  return {
    main: "src/index.ts",
    minify: true,
    workers_dev: false,
    routes: [],
    triggers: { crons: ["*/15 * * * *"] },
    vars: {
      R2_BUCKET: config.bucket,
      WEB_ORIGIN: config.domain ? `https://${config.domain}` : undefined,
    },
    d1_databases: [
      {
        binding: "DB",
        database_name: config.database,
        database_id: config.id,
        migrations_dir: "../../packages/database/data/migrations",
      },
    ],
    r2_buckets: [{ binding: "R2", bucket_name: config.bucket }],
  };
}

function frontend(config: Settings) {
  return {
    main: "worker/index.ts",
    workers_dev: !config.domain,
    routes: config.domain ? [{ pattern: config.domain, custom_domain: true }] : [],
    services: [{ binding: "API", service: config.api }],
    assets: { directory: "./build/client", run_worker_first: ["/api", "/api/*"] },
  };
}
