import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { atomic } from "../archive/cache";
import { maxBytes, readProjection } from "./snapshot";

export interface CatalogRow {
  examSourceKey?: unknown;
  sourceKey?: unknown;
  number?: unknown;
  difficulty?: unknown;
  answer?: unknown;
}

export type Add = (row: CatalogRow) => void;

const threshold = 1024 * 1024;

export class ProjectedCatalog {
  private readonly cached: string;

  constructor(
    private readonly path: string,
    base: string,
  ) {
    const token = createHash("sha256").update(path).digest("hex");
    this.cached = join(base, ".cache", "catalogs", `v1-${token}.ndjson`);
  }

  async read(add: Add) {
    const projected = Bun.file(this.path).size >= threshold;

    if (projected && (await readProjection(this.cached, this.path, add))) {
      return;
    }

    const hash = createHash("sha256");
    const input = createReadStream(this.path);
    const lines = createInterface({ input, crlfDelay: Infinity });
    let cache: string[] | undefined = projected ? [] : undefined;
    let size = 0;

    if (projected) {
      input.on("data", (chunk) => hash.update(chunk));
    }

    try {
      for await (const line of lines) {
        if (!line.trim()) {
          continue;
        }

        const row: CatalogRow = JSON.parse(line);
        add(row);

        if (cache && typeof row.examSourceKey === "string") {
          const { sourceKey, examSourceKey, number, answer, difficulty } = row;
          const identity = JSON.stringify({
            sourceKey,
            examSourceKey,
            number,
            answer,
            difficulty,
          });
          size += Buffer.byteLength(identity) + 1;

          if (size <= maxBytes) {
            cache.push(identity);
          } else {
            cache = undefined;
          }
        }
      }
    } finally {
      lines.close();
      input.destroy();
    }

    if (cache) {
      const body = cache.join("\n");
      const check = createHash("sha256").update(body).digest("hex");
      await atomic(this.cached, [hash.digest("hex"), check, body].join("\n"));
    }
  }
}
