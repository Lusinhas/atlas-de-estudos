import type { Line, Page } from "../../model";
import type { Entry, Legend } from "../result";
import { transposed } from "../transposed";
import { group, type Lane, lanes, plain } from "../versions";
import { type Cell, cells } from "./cells";
import { horizontal, vertical } from "./pairs";
import { levels } from "./rows";

export function grid(pages: Page[], marks: Legend): Entry[] {
  const result: Entry[] = [];
  let headings: Lane[] = [];

  for (const page of pages) {
    const text = page.lines.map((l) => plain(l.text)).join("\n");

    if (/GABARITO DE CORRESPONDENCIA|EQUIVALENCIA ENTRE (?:AS )?PROVAS/u.test(text)) {
      headings = [];
      continue;
    }

    const alternate =
      text.includes("RESPOSTA") && text.includes("GRUPO")
        ? transposed(page, marks)
        : undefined;

    if (alternate) {
      result.push(...alternate);
      headings = [];
      continue;
    }

    const entries: Entry[] = [];
    let pending = new Map<string, Cell[]>();

    const horizontal = page.lines.filter(
      (line) =>
        line.box[3] - line.box[1] <= 1.2 * (line.box[2] - line.box[0]) ||
        !/\p{L}{3}/u.test(line.text),
    );

    for (const row of levels(horizontal)) {
      const titles = lanes(row);

      if (titles.length) {
        headings = titles;
        pending.clear();
        continue;
      }

      pending = readRow(row, headings, marks, pending, entries);
    }

    if (entries.length && isSheet(page, text)) {
      result.push(...entries);
    }
  }

  return result;
}

function readRow(
  row: Line[],
  headings: Lane[],
  marks: Legend,
  pending: Map<string, Cell[]>,
  entries: Entry[],
) {
  const next = new Map<string, Cell[]>();
  const partitions = new Map<string, Cell[]>();
  const parts = row.map(cells);

  if (parts.some((part) => !part.length)) {
    return next;
  }

  for (const cell of parts.flat()) {
    const ids = group(headings, cell.x);
    const name = ids.join("/");
    const bucket = partitions.get(name) ?? [];
    const mismatch = cell.version && !ids.includes(cell.version);
    const invalid = mismatch && !/^\d+$/u.test(cell.value);
    bucket.push(invalid ? { ...cell, value: "?" } : cell);
    partitions.set(name, bucket);
  }

  for (const [name, tokens] of partitions) {
    const ids = name ? name.split("/") : [];

    if (tokens.every((t) => /^\d+$/u.test(t.value))) {
      next.set(name, tokens);
      continue;
    }

    const height = Math.max(...row.map((l) => l.box[3] - l.box[1]));
    const pairs = vertical(pending.get(name) ?? [], tokens, ids, marks, height);
    entries.push(...(pairs.length ? pairs : horizontal(tokens, ids, marks)));
  }

  return next;
}

function isSheet(page: Page, text: string): boolean {
  const title = /^(?:GABARITOS?|CHAVE DE RESPOSTAS|ANSWER KEY)\b/mu;
  const labeled = title.test(text);
  const machine = page.lines.filter((line) => cells(line).length > 0).length;

  return machine >= page.lines.length * (labeled ? 0.15 : 0.45);
}
