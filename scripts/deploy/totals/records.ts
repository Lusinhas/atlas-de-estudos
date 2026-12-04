import { readFileSync } from "node:fs";

export interface Extent {
  key: string;
  board: string;
  year: number;
  phase: string;
  booklet: string;
  url: string;
  total: number;
  source: string;
  sha256: string;
}

export function extents() {
  const path = new URL("../../../services/api/data/totals.json", import.meta.url);
  const rows: Extent[] = JSON.parse(readFileSync(path, "utf8"));
  const known = new Map<string, Extent>();

  for (const row of rows) {
    if (
      !row.key ||
      !row.board ||
      typeof row.phase !== "string" ||
      typeof row.booklet !== "string" ||
      !Number.isSafeInteger(row.year) ||
      !Number.isSafeInteger(row.total) ||
      row.total <= 0 ||
      !/^https?:\/\//u.test(row.url) ||
      !/^https?:\/\//u.test(row.source) ||
      !/^[a-f0-9]{64}$/u.test(row.sha256) ||
      known.has(row.key)
    ) {
      throw new Error(`Total de questões inválido ou duplicado: ${row.key}`);
    }

    known.set(row.key, row);
  }

  return known;
}
