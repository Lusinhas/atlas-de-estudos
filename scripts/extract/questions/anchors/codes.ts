import { choiceMark, type Line } from "../../model";
import type { Anchor } from "./match";

const coded = /^[A-Z]\d/u;

export function numbered(lines: Line[], all: Anchor[]) {
  const named = all.filter((mark) => !coded.test(mark.label));
  const codes = all.filter((mark) => coded.test(mark.label));

  if (!codes.length) {
    return named;
  }

  return all.filter((mark, i) => {
    if (!coded.test(mark.label) || series(mark, codes, lines, !named.length)) {
      return true;
    }

    const previous = all[i - 1];
    const next = all[i + 1];
    const span = lines.slice(mark.index + 1, next?.index);
    const prior = previous && lines.slice(previous.index + 1, mark.index);

    if (!prior && !next) {
      return span.some((line) => /\p{L}{2,}\s+\p{L}{2,}/u.test(line.text));
    }

    return hasParts(span) && (!prior || hasParts(prior));
  });
}

function series(mark: Anchor, codes: Anchor[], lines: Line[], primary: boolean) {
  return codes.some((other) => {
    if (
      other.label[0] !== mark.label[0] ||
      Math.abs(mark.number - other.number) !== 1
    ) {
      return false;
    }

    const [left, right] = mark.number < other.number ? [mark, other] : [other, mark];
    const a = lines[left.index];
    const b = lines[right.index];

    if (
      !a ||
      !b ||
      left.index >= right.index ||
      (a.column === b.column && Math.abs(a.box[0] - b.box[0]) > 15)
    ) {
      return false;
    }

    const between = lines.slice(left.index + 1, right.index);

    return (
      hasParts(between) ||
      (primary &&
        between.some((line) => line.text.length >= 25) &&
        (a.page !== b.page ||
          a.column !== b.column ||
          b.box[1] - a.box[3] > 3 * (a.box[3] - a.box[1])))
    );
  });
}

function hasParts(lines: Line[]) {
  let first = false;

  for (const line of lines) {
    const marker = choiceMark(line.text);

    if (marker?.letter === "B" && first) {
      return true;
    }

    first ||= marker?.letter === "A";
  }

  return false;
}
