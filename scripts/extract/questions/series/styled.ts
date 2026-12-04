import type { Line } from "../../model";
import { startsSet } from "../anchors/confirm";
import type { Anchor } from "../anchors/match";
import { prefix, withinRow } from "./number";

export function complete(lines: Line[], expected: number): Anchor[] | undefined {
  const width = String(expected).length;
  const found: Anchor[] = [];
  const numbers = new Set<number>();

  for (const [index, line] of lines.entries()) {
    const match = prefix(line);
    const label = match?.[1];
    const number = Number(label);

    if (!match || label?.length !== width || number < 1 || number > expected) {
      continue;
    }

    if (line.text === label && withinRow(lines, index, line)) {
      continue;
    }

    numbers.add(number);
    found.push({ index, number, label, offset: match[0].length, weak: true });
  }

  if (found.length !== expected || numbers.size !== expected || expected < 2) {
    return;
  }

  const withChoices = found.filter(({ index }, i) =>
    startsSet(lines.slice(index + 1, found[i + 1]?.index)),
  );

  if (withChoices.length > expected / 2) {
    return found;
  }
}
