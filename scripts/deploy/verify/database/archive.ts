import { createReadStream, readFileSync } from "node:fs";
import { join } from "node:path";
import { createInterface } from "node:readline";
import type { Table } from "../../content";
import { digest } from "../../runtime";
import { samples } from "./sample";

export async function verifyArchive(tables: Table[], root: string, size: number) {
  const path = join(root, "d1");
  const checksums = JSON.parse(readFileSync(join(path, "checksums.json"), "utf8"));
  const selected = samples(tables, size);
  const issues: string[] = [];

  for (const table of tables) {
    const expected = new Map(selected(table).map((r) => [table.key(r), r]));
    const keys: string[] = [];
    const rows = createReadStream(join(path, "rows", table.name + ".ndjson"));
    const lines = createInterface({ input: rows, crlfDelay: Infinity });

    for await (const line of lines) {
      const row = JSON.parse(line);
      const key = table.key(row);
      const original = expected.get(key);
      keys.push(key);

      if (original && canonical(original) !== digest(row)) {
        issues.push(`Arquivo ${table.name}: linha divergente para ${key}.`);
      }

      expected.delete(key);
    }

    const known = checksums.tables[table.name];
    const hash = digest(table.rows.map((row) => table.key(row)).sort());

    if (
      expected.size ||
      digest(keys.sort()) !== hash ||
      known?.keysSha256 !== hash ||
      known?.count !== keys.length
    ) {
      issues.push(`Arquivo ${table.name}: chaves ou contagem divergentes.`);
    }
  }

  return issues;
}

function canonical(value: unknown) {
  const json = JSON.stringify(value, (_key, child) => child ?? null);

  return digest(JSON.parse(json));
}
