import { expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { copyFileSync, symlinkSync } from "node:fs";
import { join } from "node:path";

import { databaseId, Workspace } from "./index";

const startupTimeout = 20_000;

test(
  "o servidor de desenvolvimento conecta ambos os Workers ao acervo",
  () => {
    using workspace = new Workspace();
    const configured = workspace.run("configure");
    expect(configured.status, configured.stderr).toBe(0);

    const web = development(workspace.root);
    const run = spawnSync("node", ["--input-type=module", "-e", inspection], {
      cwd: web,
      encoding: "utf8",
      timeout: startupTimeout,
      env: {
        HOME: workspace.root,
        PATH: process.env.PATH,
        WRANGLER_LOG_PATH: join(workspace.root, "wrangler.log"),
      },
    });
    expect(run.status, run.error?.message ?? run.stderr).toBe(0);
    const report = JSON.parse(run.stdout.trim().split("\n").at(-1) ?? "");

    expect(report.environments).toEqual(
      expect.arrayContaining(["ssr", "api", "client"]),
    );
    expect(report.watch).toContain("**/.wrangler/**");
    expect(report.database).toBe(databaseId);
    expect(report.bucket).toBe("midia");
    expect(report.service).toBe("estudos-interno");
  },
  startupTimeout + 5_000,
);

const inspection = [
  'import { writeSync } from "node:fs"',
  'import { createRequire } from "node:module"',
  'import { resolveConfig } from "vite"',
  'const config = await resolveConfig({ logLevel: "silent" }, "serve")',
  'const require = createRequire(import.meta.resolve("@cloudflare/vite-plugin"))',
  'const { unstable_getMiniflareWorkerOptions: get } = require("wrangler")',
  'const api = get("../api/wrangler.jsonc").workerOptions',
  'const web = get("./wrangler.jsonc").workerOptions',
  "const database = api.d1Databases.DB.id",
  "const bucket = api.r2Buckets.R2.id",
  "const service = web.serviceBindings.API.name",
  "const environments = Object.keys(config.environments)",
  "const watch = config.server.watch.ignored",
  "writeSync(1, JSON.stringify({ environments, watch, database, bucket, service }))",
  "process.exit(0)",
].join("\n");

function development(root: string) {
  const services = join(import.meta.dir, "../../services");
  const sources = { api: ["src"], web: ["app", "src", "tooling", "worker"] };

  for (const service of ["api", "web"] as const) {
    const destination = join(root, "services", service);

    for (const name of ["node_modules", "package.json", ...sources[service]]) {
      symlinkSync(join(services, service, name), join(destination, name));
    }
  }

  const web = join(root, "services/web");
  copyFileSync(join(services, "web/vite.config.ts"), join(web, "vite.config.ts"));

  return web;
}
