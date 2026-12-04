import type { Line } from "../../model";
import type { Entry, Legend } from "../result";
import { plain } from "../versions";

export interface RecordLine extends Entry {
  aliases: number[];
  x: number;
  y: number;
}

const columns = /^([\d/]+)\s+(\d+\**|ANULAD[AO]|CANCELAD[AO]|\(?\*+\)?)(?:\s+(.*))?$/u;
const additions = /^\d+(?:\s*[-+,;]\s*\d+)*$/u;

export function record(row: Line[], legend: Legend): RecordLine | undefined {
  const line = row[0];

  if (!line) {
    return;
  }

  const text = row.map((value) => plain(value.text)).join(" ");
  const match = columns.exec(text);

  if (!match?.[1] || !match[2]) {
    return;
  }

  const positions = match[1].split("/").map(Number);

  if (positions.some((n) => !Number.isSafeInteger(n) || n < 1)) {
    return;
  }

  const [number, ...aliases] = positions as [number, ...number[]];
  const raw = match[2].replace(/[()]/gu, "");
  const cancelled =
    /^(?:ANULAD[AO]|CANCELAD[AO])$/u.test(raw) || legend.cancels(raw, number);
  const suffix = /^(\d+)(\*+)$/u.exec(raw);
  const numeric =
    suffix?.[1] && suffix[2] && legend.corrects(suffix[2]) ? suffix[1] : raw;
  let value = cancelled ? "ANULADA" : numeric;

  if (!cancelled && (!/^\d+$/u.test(numeric) || !consistent(numeric, match[3]))) {
    value = `?${match[2]} ${match[3] ?? ""}`.trim();
  }

  return { number, aliases, value, x: line.box[0], y: line.box[1], group: [] };
}

function consistent(raw: string, expression: string | undefined): boolean {
  if (!expression) {
    return true;
  }

  if (!additions.test(expression)) {
    return false;
  }

  const terms = expression.split(/\s*[-+,;]\s*/u).map(Number);

  return (
    new Set(terms).size === terms.length &&
    terms.every((n) => n > 0 && Number.isInteger(Math.log2(n))) &&
    terms.reduce((total, n) => total + n, 0) === Number(raw)
  );
}
