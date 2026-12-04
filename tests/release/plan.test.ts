import { expect, test } from "bun:test";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { Workspace } from "./index";

const steps = [
  "install:all",
  "build",
  "deploy:api",
  "db:d1:migrate:remote",
  "db:d1:study:remote",
  "db:d1:editions:remote",
];

const recorder = [
  'import { appendFileSync } from "node:fs"',
  'import { join } from "node:path"',
  "const args = [process.env.npm_lifecycle_event, ...process.argv.slice(2)]",
  "const record = { args, context: process.env.RELEASE_TEST_CONTEXT }",
  'appendFileSync(join(import.meta.dir, "events"), JSON.stringify(record) + "\\n")',
].join("\n");

test("provisions the API and its schema before publishing the public site", () => {
  expect(deploy()).toEqual([
    ["install:all"],
    ["build"],
    ["deploy:api"],
    ["db:d1:migrate:remote", "--force"],
    ["db:d1:study:remote"],
    ["db:d1:editions:remote"],
    ["deploy:built"],
  ]);
});

test("a rehearsal packages both Workers without remote migrations", () => {
  expect(deploy("--dry-run")).toEqual([
    ["install:all"],
    ["build"],
    ["deploy:api", "--dry-run"],
    ["deploy:built", "--dry-run"],
  ]);
});

function deploy(...flags: string[]) {
  const commands = Object.fromEntries(steps.map((name) => [name, "bun record.ts"]));
  using workspace = new Workspace(commands);
  const scripts = { "deploy:built": "bun ../../record.ts" };
  const manifest = join(workspace.root, "services/web/package.json");
  writeFileSync(manifest, JSON.stringify({ scripts }));
  writeFileSync(join(workspace.root, "record.ts"), recorder);

  const run = workspace.run("deploy", flags, { RELEASE_TEST_CONTEXT: "from-ci" });
  expect(run.status, run.stderr).toBe(0);
  const log = readFileSync(join(workspace.root, "events"), "utf8").trimEnd();

  return log.split("\n").map((line) => {
    const event = JSON.parse(line);
    expect(event.context).toBe("from-ci");

    return event.args;
  });
}
