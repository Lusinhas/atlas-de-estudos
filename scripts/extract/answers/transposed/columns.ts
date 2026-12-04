import type { Cell } from "../grid/cells";

export type Column = { group: string; x: number; tolerance: number } | undefined;

export function columns(kinds: string[], labels: Cell[]): Column[] | undefined {
  const result: Column[] = [];
  const seen = new Set<string>();
  let index = 0;

  for (const kind of kinds) {
    if (kind === "RESPOSTA") {
      result.push(undefined);
      seen.clear();
      continue;
    }

    const cell = labels[index];

    if (!cell || !/^[A-Z]$/u.test(cell.value) || seen.has(cell.value)) {
      return;
    }

    const left = cell.x - (labels[index - 1]?.x ?? -Infinity);
    const right = (labels[index + 1]?.x ?? Infinity) - cell.x;
    result.push({ group: cell.value, x: cell.x, tolerance: Math.min(left, right) / 2 });
    seen.add(cell.value);
    index++;
  }

  return index === labels.length ? result : undefined;
}
