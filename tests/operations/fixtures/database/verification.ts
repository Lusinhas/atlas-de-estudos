import {
  chmodSync,
  copyFileSync,
  cpSync,
  mkdirSync,
  readFileSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";

import { cli, type Deployment } from "../command";

const project = resolve(import.meta.dir, "../../../..");

export function verifier(fixture: Deployment, database: string) {
  const cwd = join(fixture.root, "verify");

  for (const name of [
    "scripts/deploy",
    "scripts/cloudflare",
    "services/api/data/booklets.json",
    "services/api/data/calculations",
    "services/api/data/models",
    "services/api/data/totals.json",
    "packages/database/src/environment",
  ]) {
    cpSync(join(project, name), join(cwd, name), { recursive: true });
  }

  const archive = "packages/database/src/source";
  symlinkSync(join(project, archive), join(cwd, archive), "dir");
  symlinkSync(join(project, "node_modules"), join(cwd, "node_modules"), "dir");
  const { scripts } = JSON.parse(readFileSync(join(project, "package.json"), "utf8"));
  writeFileSync(join(cwd, "package.json"), JSON.stringify({ scripts }));
  installReader(cwd);

  return (sample: number) =>
    cli(
      "deploy:verify",
      fixture.archive.root,
      fixture.out,
      ["--local", "--skip-r2", "--sample", String(sample)],
      { ATLAS_TEST_DATABASE: database },
      cwd,
    );
}

function installReader(cwd: string) {
  const api = join(cwd, "services/api");
  const wrangler = join(api, "node_modules/wrangler");
  const binary = join(wrangler, "query.ts");
  mkdirSync(wrangler, { recursive: true });
  writeFileSync(join(api, "package.json"), "{}");
  writeFileSync(
    join(wrangler, "package.json"),
    JSON.stringify({ bin: { wrangler: "query.ts" } }),
  );
  copyFileSync(join(import.meta.dir, "wrangler.ts"), binary);
  chmodSync(binary, 0o700);
}
