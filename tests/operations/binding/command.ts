import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { Deployment } from "../fixtures";
import { mediaProject, mediaRecords } from "../inventory/fixtures";
import type { State } from "./bucket";

const migrations = resolve(
  import.meta.dir,
  "../../../packages/database/data/migrations",
);

export function runStorage(
  fixture: Deployment,
  state: State,
  local = true,
  preview?: string,
) {
  const { root, out } = fixture;
  const config = join(root, "wrangler.json");
  const stateFile = join(root, "storage.json");
  const persist = join(root, "d1");
  const cwd = mediaProject(fixture);

  writeFileSync(stateFile, JSON.stringify(state));

  if (!existsSync(config)) {
    writeConfig(config, local, preview);

    if (local) {
      migrate(cwd, config, persist);
    }
  }

  const loader = import.meta.resolve("tsx");
  const proxy = pathToFileURL(join(import.meta.dirname, "proxy.ts")).href;

  const result = Bun.spawnSync({
    cmd: [
      process.execPath,
      "--no-env-file",
      "--preload",
      join(import.meta.dir, "proxy.ts"),
      "scripts/deploy/index.ts",
      "editions",
      local ? "--local" : "--remote",
      ...(local ? ["--persist-to", persist] : []),
      "--out",
      out,
      "--config",
      config,
    ],
    cwd,
    env: {
      PATH: process.env.PATH,
      ...(local ? {} : { NODE_OPTIONS: `--import=${loader} --import=${proxy}` }),
      CLOUDFLARE_API_TOKEN: "token-sintetico-sem-acesso",
      CLOUDFLARE_ACCOUNT_ID: "00000000000000000000000000000000",
      XDG_CONFIG_HOME: join(root, "config"),
      WRANGLER_HOME: join(root, "wrangler-home"),
      ATLAS_TEST_R2: root,
      WRANGLER_LOG_PATH: join(root, "wrangler.log"),
      WRANGLER_SEND_METRICS: "false",
    },
    stdout: "pipe",
    stderr: "pipe",
  });

  if (!existsSync(join(root, "profile.json"))) {
    throw new Error(result.stderr.toString() || result.stdout.toString());
  }

  return {
    status: result.exitCode,
    diagnostic: result.stderr.toString(),
    stored: JSON.parse(readFileSync(stateFile, "utf8")) as State,
    profile: JSON.parse(readFileSync(join(root, "profile.json"), "utf8")),
    report: JSON.parse(readFileSync(join(out, "r2/report.json"), "utf8")),
    records: local ? mediaRecords(persist) : undefined,
  };
}

function writeConfig(path: string, local: boolean, preview?: string) {
  const database = {
    binding: "DB",
    database_name: "atlas-test",
    database_id: crypto.randomUUID(),
  };
  const config = {
    name: "atlas-test",
    compatibility_date: "2026-11-27",
    d1_databases: local ? [database] : [],
    r2_buckets: [
      {
        binding: "R2",
        bucket_name: "atlas",
        preview_bucket_name: preview,
        jurisdiction: "eu",
      },
    ],
  };

  writeFileSync(path, JSON.stringify(config));
}

function migrate(cwd: string, config: string, persist: string) {
  const paths = readdirSync(migrations)
    .filter((name) => name.endsWith(".sql"))
    .sort();
  const sql = paths
    .map((name) => readFileSync(join(migrations, name), "utf8"))
    .join("\n");
  const file = join(persist, "..", "migrations.sql");
  writeFileSync(file, sql);

  const result = Bun.spawnSync({
    cmd: [
      join(cwd, "services/api/node_modules/.bin/wrangler"),
      "d1",
      "execute",
      "DB",
      "--config",
      config,
      "--local",
      "--persist-to",
      persist,
      "--file",
      file,
      "--yes",
    ],
    cwd,
    env: { PATH: process.env.PATH, WRANGLER_SEND_METRICS: "false" },
  });

  if (result.exitCode !== 0) {
    throw new Error(result.stderr.toString() || result.stdout.toString());
  }
}
