import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { projectRoot } from "../../environment";

export function execute(database: string, local: boolean, sql: string): void {
  const root = mkdtempSync(join(tmpdir(), "atlas-admin-"));
  const path = join(root, "account.sql");

  try {
    writeFileSync(path, sql, { mode: 0o600 });
    runWrangler(database, local, path);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

function runWrangler(database: string, local: boolean, path: string) {
  const wrangler = join(projectRoot, "services/api/node_modules/.bin/wrangler");
  const args = [
    "d1",
    "execute",
    database,
    local ? "--local" : "--remote",
    "--config",
    "services/api/wrangler.jsonc",
    "--file",
    path,
    "--yes",
  ];
  const result = spawnSync(wrangler, args, {
    cwd: projectRoot,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });

  if (result.error) {
    throw result.error;
  }

  if (result.status !== 0) {
    throw new Error(
      "Não foi possível criar o administrador no D1. " +
        "Confira as migrações, a conexão e se o usuário já existe.",
    );
  }
}
