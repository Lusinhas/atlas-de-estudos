import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const root = resolve(import.meta.dir, "../../../..");
type Command = "deploy:d1" | "deploy:r2" | "deploy:verify";

export function cli(
  command: Command,
  archiveRoot: string,
  out: string,
  args: string[] = [],
  env: NodeJS.ProcessEnv = {},
  cwd = root,
) {
  if (!args.some((arg) => ["--file-only", "--dry-run", "--local"].includes(arg))) {
    throw new Error("O teste precisa de um destino local ou de geração de arquivos.");
  }

  const selected = args.some(
    (arg) => arg === "--config" || arg.startsWith("--config="),
  );
  const config = selected ? [] : ["--config", temporaryConfig(dirname(out))];
  const result = Bun.spawnSync({
    cmd: [process.execPath, "run", command, "--out", out, ...config, ...args],
    cwd,
    env: { ...process.env, ...env, CONTENT_SOURCE: archiveRoot },
    stdout: "pipe",
    stderr: "pipe",
  });

  return {
    status: result.exitCode,
    stdout: result.stdout.toString(),
    stderr: result.stderr.toString(),
  };
}

function temporaryConfig(directory: string) {
  const path = join(directory, "wrangler.json");

  if (!existsSync(path)) {
    const config = {
      name: "atlas-operations-test",
      compatibility_date: "2026-11-27",
      d1_databases: [
        {
          binding: "DB",
          database_name: "atlas-test",
          database_id: crypto.randomUUID(),
        },
      ],
      r2_buckets: [{ binding: "R2", bucket_name: "atlas-assets" }],
    };

    mkdirSync(directory, { recursive: true });
    writeFileSync(path, JSON.stringify(config));
  }

  return path;
}
