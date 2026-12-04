import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { Deployment } from "../fixtures";
import { writeSource } from "../fixtures";
import type { State } from "./bucket";

export function runStorage(
  fixture: Deployment,
  state: State,
  local = false,
  preview?: string,
  editionRoot?: string,
) {
  writeSource(fixture.archive);
  const { root, out } = fixture;
  const config = join(root, "wrangler.json");
  const stateFile = join(root, "storage.json");

  writeFileSync(stateFile, JSON.stringify(state));
  writeFileSync(
    config,
    JSON.stringify({
      name: "atlas-test",
      compatibility_date: "2026-11-27",
      r2_buckets: [
        {
          binding: "R2",
          bucket_name: "atlas",
          preview_bucket_name: preview,
          jurisdiction: "eu",
        },
      ],
    }),
  );
  const cwd = editionRoot ?? resolve(import.meta.dir, "../../..");
  const loader = import.meta.resolve("tsx");
  const proxy = pathToFileURL(join(import.meta.dirname, "proxy.ts")).href;

  const result = Bun.spawnSync({
    cmd: [
      process.execPath,
      "--no-env-file",
      "--preload",
      join(import.meta.dir, "proxy.ts"),
      ...(editionRoot
        ? ["scripts/deploy/index.ts", "editions"]
        : [
            join(cwd, "tests/operations/fixtures/command/storage.ts"),
            fixture.archive.root,
          ]),
      local ? "--local" : "--remote",
      "--out",
      out,
      "--config",
      config,
    ],
    cwd,
    env: {
      PATH: process.env.PATH,
      NODE_OPTIONS: `--import=${loader} --import=${proxy}`,
      CLOUDFLARE_API_TOKEN: "token-sintetico-sem-acesso",
      CLOUDFLARE_ACCOUNT_ID: "00000000000000000000000000000000",
      XDG_CONFIG_HOME: join(root, "config"),
      WRANGLER_HOME: join(root, "wrangler-home"),
      ATLAS_TEST_R2: root,
      WRANGLER_LOG_PATH: join(root, "wrangler.log"),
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
  };
}
