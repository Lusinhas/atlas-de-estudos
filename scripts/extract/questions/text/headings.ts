import type { Line } from "../../model";
import { ordinals } from "./ordinals";

const heading = /^quest[ãa]o(?:\s+n[.º°o]?)?$/iu;
const suffix = /^\d{1,3}(?:[.):]\s*|\s+|$)/u;
const responds = /\b(?:para|ao)\s+responder(?:\s+[aà]s?)?$/iu;
const reference = /^quest(?:[aã]o|[oõ]es)\s+(?:de\s+)?\d/iu;

export function headings(lines: Line[]) {
  const result: Line[] = [];

  for (const line of ordinals(lines)) {
    if (/^#{3,}$/u.test(line.text)) {
      continue;
    }

    const last = result.at(-1);

    if (last && continues(last, line)) {
      result[result.length - 1] = {
        ...last,
        text: `${last.text} ${line.text}`,
        rich: `${last.rich} ${line.rich}`,
        box: [
          Math.min(last.box[0], line.box[0]),
          Math.min(last.box[1], line.box[1]),
          Math.max(last.box[2], line.box[2]),
          Math.max(last.box[3], line.box[3]),
        ],
      };
    } else {
      result.push(line);
    }
  }

  return result;
}

function continues(first: Line, next: Line) {
  return (
    first.page === next.page &&
    first.column === next.column &&
    Math.abs(first.box[3] - next.box[1]) <
      Math.max(25, 2 * (first.box[3] - first.box[1])) &&
    ((heading.test(first.text) && suffix.test(next.text)) ||
      (responds.test(first.text) && reference.test(next.text)))
  );
}
