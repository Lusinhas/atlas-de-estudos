import { execFile, spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { promisify } from "node:util";
import type { Options } from "./options";
import { projectRoot } from "./source";

export class Wrangler {
  private readonly args: string[];
  private readonly binary: string;

  constructor(options: Options) {
    this.args = [
      "d1",
      "execute",
      options.database,
      options.local ? "--local" : "--remote",
      "--config",
      options.config,
      ...(options["persist-to"] ? ["--persist-to", options["persist-to"]] : []),
    ];
    const require = apiRequire();
    const manifest = require.resolve("wrangler/package.json");
    this.binary = join(dirname(manifest), require(manifest).bin.wrangler);
  }

  apply(file: string) {
    this.run(["--yes", "--file", file]);
  }

  async importFile(file: string) {
    try {
      await promisify(execFile)(this.binary, [...this.args, "--yes", "--file", file], {
        maxBuffer: 64 * 1024 * 1024,
      });
    } catch (cause) {
      const error = cause as {
        code?: string | number;
        signal?: string;
        stderr?: string;
      };
      const guard = error.stderr?.match(
        /(?:Reaplique a revisão interrompida|Mídia mudou durante a publicação)[^'"\n]*/u,
      );
      const database = error.stderr?.match(
        /no such (?:table|column): [a-z_][a-z0-9_.]*|[A-Z ]+ constraint failed|SQLITE_[A-Z_]+|HTTP [45]\d{2}/iu,
      );
      const reason =
        guard?.[0]?.slice(0, 180) ?? database?.[0] ?? error.signal ?? error.code ?? "?";
      throw new Error(`Falha na importação do lote D1 (${reason}). Arquivo: ${file}`);
    }
  }

  query(sql: string): Record<string, unknown>[] {
    const output = this.run(["--json", "--command", sql]);
    const groups = JSON.parse(output);

    if (
      !Array.isArray(groups) ||
      !groups.every((group) => Array.isArray(group.results))
    ) {
      throw new Error("Resposta inválida do Wrangler D1.");
    }

    return groups.flatMap((group) => group.results);
  }

  private run(extra: string[]) {
    const result = spawnSync(this.binary, [...this.args, ...extra], {
      encoding: "utf8",
      maxBuffer: 64 * 1024 * 1024,
    });

    if (result.error || result.status !== 0) {
      const reason = result.error?.message || result.stderr || result.stdout;
      throw new Error("Wrangler D1: " + reason.slice(0, 2000));
    }

    return result.stdout;
  }
}

export function apiRequire() {
  return createRequire(join(projectRoot, "services/api/package.json"));
}
