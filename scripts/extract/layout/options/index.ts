import type { Line } from "../../model";
import { choiceNumber } from "../pages";
import { cells, heading, type Mark } from "./cells";

export function options(lines: Line[]) {
  const output: Line[] = [];
  let next = 0;

  for (const [at, line] of lines.entries()) {
    if (at < next) {
      continue;
    }

    const first = { at, line, label: 0 };
    const group = choiceNumber(line) === 0 ? grid(lines, first) : null;

    output.push(...(group?.ordered ?? [line]));
    next = group?.end ?? at + 1;
  }

  return output;
}

function grid(lines: Line[], first: Mark) {
  const marks = [first];

  for (const [offset, line] of lines.slice(first.at + 1).entries()) {
    const index = choiceNumber(line);

    if (heading.test(line.text) || marks.some((mark) => mark.label === index)) {
      break;
    }

    if (index >= 0) {
      marks.push({ at: first.at + 1 + offset, label: index, line });
    }
  }

  const right = marks.find(
    ({ line }) =>
      line.box[0] > first.line.box[0] + 30 &&
      Math.abs(line.box[1] - first.line.box[1]) <= 7,
  );
  const complete = marks.length >= 4 && marks.every((m) => m.label < marks.length);

  return right && complete ? cells(lines, first, marks, right.line.box[0]) : null;
}
