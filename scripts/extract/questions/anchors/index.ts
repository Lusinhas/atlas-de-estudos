import type { Kind, Line } from "../../model";
import { complete } from "../series";
import { numbers as sumNumbers } from "../sum";
import { numbered } from "./codes";
import { confirmed } from "./confirm";
import { type Anchor, match } from "./match";

export type { Anchor } from "./match";

export function anchors(lines: Line[], expected?: number, kind?: Kind): Anchor[] {
  const all = lines.flatMap((line, index) => {
    const value = match(line, index);

    return value ? [value] : [];
  });
  const strong = numbered(
    lines,
    all.filter((anchor) => !anchor.weak),
  );

  if (kind === "objective" && expected && !strong.length) {
    const styled = complete(lines, expected);

    if (styled) {
      return styled;
    }
  }

  const numbers = new Set(strong.map((anchor) => anchor.number));
  const weak = all.filter(
    (anchor) =>
      anchor.weak &&
      !numbers.has(anchor.number) &&
      (!expected || anchor.number <= expected),
  );

  if (kind === "sum") {
    if (strong.length) {
      return strong;
    }

    const labels = sumNumbers(lines);
    const headers = new Set(
      labels
        .filter(
          (_, i) =>
            labels[i + 1]?.number === 1 &&
            labels[i + 2]?.number === 2 &&
            labels[i + 3]?.number === 4,
        )
        .map((entry) => entry.index),
    );

    return weak.filter((anchor) => headers.has(anchor.index));
  }

  return [...strong, ...confirmed(lines, strong, weak)].sort(
    (a, b) => a.index - b.index,
  );
}

export { anomalies } from "./issues";
