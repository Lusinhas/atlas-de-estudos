import type { Entry, Group, Legend } from "../result";
import { answer, type Cell } from "./cells";

export function horizontal(tokens: Cell[], ids: Group, marks: Legend): Entry[] {
  const output: Entry[] = [];
  let number: number | undefined;
  let values: string[] = [];

  for (const token of tokens) {
    if (/^\d+$/u.test(token.value)) {
      if (number !== undefined && values.length) {
        output.push(entry(number, values, ids, marks));
      }

      number = Number(token.value);
      values = [];
    } else if (number !== undefined) {
      values.push(token.value);
    }
  }

  if (number !== undefined && values.length) {
    output.push(entry(number, values, ids, marks));
  }

  return output;
}

export function vertical(
  labels: Cell[],
  tokens: Cell[],
  ids: Group,
  marks: Legend,
  height: number,
): Entry[] {
  if (
    labels.length !== tokens.length ||
    !labels.length ||
    !tokens.every((c) => !/^\d+$/u.test(c.value))
  ) {
    return [];
  }

  const output: Entry[] = [];

  for (const [i, label] of labels.entries()) {
    const token = tokens[i];
    const neighbor = labels[i + 1] ?? labels[i - 1];
    const step = neighbor ? Math.abs(neighbor.x - label.x) : 0;

    if (!token || Math.abs(label.x - token.x) >= Math.max(height, step * 0.45)) {
      return [];
    }

    output.push(entry(Number(label.value), [token.value], ids, marks));
  }

  return output;
}

function entry(number: number, values: string[], group: Group, marks: Legend) {
  const first = values[0];
  const value = values.length === 1 && first ? answer(first, marks, number) : null;

  return { number, group, value: value ?? `?${values.join("/")}` };
}
