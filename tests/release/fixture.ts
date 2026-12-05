import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const project = resolve(import.meta.dir, "../..");
export const databaseId = "10fa2a7e-3f37-4219-8fa5-1a069b7603c8";

const environment = [
  "API_WORKER_NAME=estudos-interno",
  "WEB_WORKER_NAME=estudos-publico",
  "WEB_DOMAIN=estudos.example.org",
  "D1_DATABASE_NAME=acervo",
  `D1_DATABASE_ID=${databaseId}`,
  "R2_BUCKET=midia",
  "CLOUDFLARE_API_TOKEN=credentials-for-test-only",
  "PRIVATE_TEST_SECRET=private-key-for-test-only",
];

export function prepare(root: string, steps: Record<string, string>) {
  const directories = [
    "scripts/cloudflare",
    "scripts/release",
    "packages/database/src/environment",
  ];

  for (const path of directories) {
    cpSync(join(project, path), join(root, path), { recursive: true });
  }

  for (const service of ["api", "web"]) {
    mkdirSync(join(root, "services", service), { recursive: true });
  }

  const manifest = JSON.parse(readFileSync(join(project, "package.json"), "utf8"));
  const { configure, deploy } = manifest.scripts;
  const scripts = { ...steps, configure, deploy };

  writeFileSync(join(root, "package.json"), JSON.stringify({ scripts }));
  writeFileSync(join(root, ".env"), environment.join("\n"));
}

export function installWrangler(root: string) {
  const bin = join(root, "services/api/node_modules/.bin");
  const code = [
    "#!/usr/bin/env bun",
    'import { appendFileSync } from "node:fs";',
    "const args = process.argv.slice(2);",
    "const record = { args, context: process.env.RELEASE_TEST_CONTEXT };",
    'appendFileSync("../../events", JSON.stringify(record) + "\\n");',
    'if (args[1] === "list") console.log(process.env.RELEASE_DATABASES || "[]");',
  ].join("\n");
  mkdirSync(bin, { recursive: true });
  writeFileSync(join(bin, "wrangler"), code, { mode: 0o755 });
}
