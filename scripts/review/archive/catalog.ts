import { createReadStream } from "node:fs";
import { createInterface } from "node:readline";
import type { Job } from "../../extract/command";
import { type Supplied, supplied } from "./schema";

export async function catalogs(jobs: Job[]) {
  const paths = new Map<string, Set<string>>();
  const result = new Map<string, Map<string, Supplied>>();

  for (const job of jobs) {
    if (job.catalog) {
      const ids = paths.get(job.catalog) ?? new Set();

      for (const id of [job.id, ...job.aliases]) {
        ids.add(id);
      }

      paths.set(job.catalog, ids);
    }
  }

  for (const [file, ids] of paths) {
    const rows = new Map<string, Supplied>();
    const input = createReadStream(file);

    try {
      for await (const line of createInterface({ input, crlfDelay: Infinity })) {
        if (!line.trim()) {
          continue;
        }

        const row = JSON.parse(line);

        if (ids.has(row.examSourceKey)) {
          const data = supplied.parse(row);

          if (rows.has(data.sourceKey)) {
            throw new Error(`Chave repetida em ${file}: ${data.sourceKey}`);
          }

          rows.set(data.sourceKey, data);
        }
      }
    } finally {
      input.destroy();
    }

    result.set(file, rows);
  }

  return result;
}
