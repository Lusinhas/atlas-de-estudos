import type { Line } from "../../model";
import type { Legend } from "../result";
import { plain } from "../versions";

export interface Cell {
  value: string;
  x: number;
  version?: string;
}

const token = /\d+|ANULAD[AO]|CANCELAD[AO]|\*+|\?|[A-E](?:\/[A-E])+|[A-Z]/gu;
const separators = /^[\s.,:;/()[\]\p{Pd}−]*$/u;
const prefix = /(?<!\S)([A-Z][A-Z\d]*)\s+(?=\d+\s*[\p{Pd}−])/gu;

export function cells(line: Line): Cell[] {
  const label = plain(line.text).replace(/^QUEST(?:AO|ION)\s+/u, "");
  const versions = [...label.matchAll(prefix)];
  const version = versions[0]?.[1];

  if (versions.some((item) => item[1] !== version)) {
    return [];
  }

  const text = label.replace(prefix, (code) => " ".repeat(code.length));
  const matches = [...text.matchAll(token)];

  if (
    !matches.length ||
    !separators.test(text.replace(token, "")) ||
    /[A-Z]{2,}/u.test(text.replace(/ANULAD[AO]|CANCELAD[AO]/gu, "")) ||
    /\d[.,]\d/u.test(text)
  ) {
    return [];
  }

  const [left, , right] = line.box;

  return matches.map((m) => ({
    x: left + (right - left) * ((m.index + m[0].length / 2) / text.length),
    value: m[0],
    version,
  }));
}

export function answer(value: string, marks: Legend, number: number): string | null {
  if (/^[A-E](?:\/[A-E])*$/u.test(value)) {
    const letters = value.split("/");

    return new Set(letters).size === letters.length ? letters.sort().join("/") : null;
  }

  return /^(?:ANULAD[AO]|CANCELAD[AO])$/u.test(value) || marks.cancels(value, number)
    ? "ANULADA"
    : null;
}
