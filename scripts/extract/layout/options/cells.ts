import type { Line } from "../../model";
import { choiceNumber } from "../pages";

export interface Mark {
  at: number;
  label: number;
  line: Line;
}

export const heading =
  /^(?:quest[ãa]o\s*\d+|\{\d+\}|textos?\s+(?:comu[mns]*|para as questões)|instruç[ãõ]o)/iu;

export function cells(lines: Line[], first: Mark, marks: Mark[], divide: number) {
  const lists: Line[][] = marks.map(() => []);
  const marksAt = new Map(marks.map((mark) => [mark.at, mark.label]));
  const last = Math.max(...marksAt.keys());
  const active = [-1, -1];
  let end = first.at;
  let previous = first.line;

  for (const line of lines.slice(first.at)) {
    if (end > last && !continuation(line, previous, first, marks)) {
      break;
    }

    const side = Number(line.box[0] >= divide - 3);
    const index = marksAt.get(end) ?? active[side] ?? -1;
    const bucket = lists[index];

    if (!bucket) {
      return null;
    }

    active[side] = index;
    bucket.push(line);
    previous = line;
    end++;
  }

  return { ordered: lists.flat(), end };
}

function continuation(line: Line, prior: Line, first: Mark, marks: Mark[]) {
  if (
    heading.test(line.text) ||
    /^\d{1,3}$/u.test(line.text) ||
    choiceNumber(line) >= 0
  ) {
    return false;
  }

  const gap = line.box[1] - prior.box[3];
  const height = Math.max(4, prior.box[3] - prior.box[1]);

  return (
    marks.some((mark) => mark.line.block === line.block) ||
    (gap < height * 0.75 && line.box[0] > first.line.box[0] + 5)
  );
}
