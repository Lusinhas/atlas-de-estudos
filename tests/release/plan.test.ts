import { expect, test } from "bun:test";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { installWrangler, Workspace } from "./index";

const steps = ["install:all", "build", "deploy:api", "db:d1:migrate:remote"];

const recorder = [
  'import { appendFileSync } from "node:fs"',
  'import { join } from "node:path"',
  "const args = [process.env.npm_lifecycle_event, ...process.argv.slice(2)]",
  "const record = { args, context: process.env.RELEASE_TEST_CONTEXT }",
  'appendFileSync(join(import.meta.dir, "events"), JSON.stringify(record) + "\\n")',
].join("\n");

test("migrates a configured database before replacing the API", () => {
  expect(deploy()).toEqual([
    ["install:all"],
    ["build"],
    ["db:d1:migrate:remote", "--force"],
    ["deploy:api"],
    ["deploy:built"],
  ]);
});

test("creates a missing named database before applying migrations", () => {
  expect(deploy([], { D1_DATABASE_ID: "" })).toEqual([
    ["install:all"],
    ["build"],
    ["d1", "list", "--json"],
    ["d1", "create", "acervo", "--no-update-config"],
    ["db:d1:migrate:remote", "--force"],
    ["deploy:api"],
    ["deploy:built"],
  ]);
});

test("reuses an existing named database on the next deployment", () => {
  const env = { D1_DATABASE_ID: "", RELEASE_DATABASES: '[{"name":"acervo"}]' };
  const events = deploy([], env);
  expect(events.slice(2, 5)).toEqual([
    ["d1", "list", "--json"],
    ["db:d1:migrate:remote", "--force"],
    ["deploy:api"],
  ]);
});

test("stops before creation or publication when the database list is invalid", () => {
  const env = { D1_DATABASE_ID: "", RELEASE_DATABASES: '{"error":"lookup failed"}' };
  expect(deploy([], env, 1)).toEqual([
    ["install:all"],
    ["build"],
    ["d1", "list", "--json"],
  ]);
});

test("a rehearsal packages both Workers without remote migrations", () => {
  expect(deploy(["--dry-run"])).toEqual([
    ["install:all"],
    ["build"],
    ["deploy:api", "--dry-run"],
    ["deploy:built", "--dry-run"],
  ]);
});

function deploy(
  flags: string[] = [],
  environment: NodeJS.ProcessEnv = {},
  expectedStatus = 0,
) {
  const commands = Object.fromEntries(steps.map((name) => [name, "bun record.ts"]));
  using workspace = new Workspace(commands);
  const scripts = { "deploy:built": "bun ../../record.ts" };
  const manifest = join(workspace.root, "services/web/package.json");
  writeFileSync(manifest, JSON.stringify({ scripts }));
  writeFileSync(join(workspace.root, "record.ts"), recorder);
  installWrangler(workspace.root);

  const run = workspace.run("deploy", flags, {
    RELEASE_TEST_CONTEXT: "from-ci",
    ...environment,
  });
  expect(run.status, run.stderr).toBe(expectedStatus);
  const log = readFileSync(join(workspace.root, "events"), "utf8").trimEnd();

  return log.split("\n").map((line) => {
    const event = JSON.parse(line);
    expect(event.context).toBe("from-ci");

    return event.args;
  });
}
