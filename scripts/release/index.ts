import { execFileSync } from "node:child_process";
import { rm } from "node:fs/promises";
import { configuration, required } from "./config.ts";

const dry = process.argv.includes("--dry-run");
const migrate = process.argv.includes("--migrate");
const service = /^[a-z][a-z0-9-]{1,48}$/;
const wrangler = "services/frontend/node_modules/wrangler/bin/wrangler.js";
const backend = required("ATLAS_BACKEND_WORKER", service, "ATLAS_API_WORKER");
const frontend = required("ATLAS_FRONTEND_WORKER", service, "ATLAS_WEB_WORKER");
const bucket = required("ATLAS_R2_BUCKET", /^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/);
const db = required("ATLAS_D1_ID", /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i);
if (backend === frontend) {
  throw new Error("Cada Worker precisa de um nome próprio.");
}

const files: string[] = [];
try {
  files.push(
    await configuration("services/backend", (config) => {
      config.name = backend;
      config.d1_databases = [
        { binding: "DB", database_id: db, migrations_dir: "migrations" },
      ];
      config.r2_buckets = [{ binding: "MEDIA", bucket_name: bucket }];
      config.vars = { R2_BUCKET: bucket };
    }),
  );
  files.push(
    await configuration("services/frontend", (config) => {
      config.name = frontend;
      config.workers_dev = true;
      config.services = [{ binding: "API", service: backend }];
    }),
  );

  if (migrate) {
    execFileSync(
      process.execPath,
      [wrangler, "d1", "migrations", "apply", "DB", "--config", files[0], "--remote"],
      { stdio: "inherit" },
    );
  }

  for (const config of migrate ? [] : files) {
    const args = dry ? ["--dry-run"] : [];
    execFileSync(process.execPath, [wrangler, "deploy", "--config", config, ...args], {
      stdio: "inherit",
    });
  }
} finally {
  await Promise.all(files.map((path) => rm(path, { force: true })));
}
