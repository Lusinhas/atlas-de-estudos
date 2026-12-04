import { choiceMark, type Line } from "../../model";
import { segment } from "../text";

const consecutive = /(?:\s{2,}|\t+|\s+(?=\())(\(?[A-Ha-h][).])(?=\s|$)/gu;

export function letter(line: Line) {
  return choiceMark(line.text);
}

export function split(line: Line): Line[] {
  const first = letter(line);

  if (!first) {
    return [line];
  }

  const breaks = [0];
  let previous = first.letter.charCodeAt(0);

  for (const match of line.text.matchAll(consecutive)) {
    const label = match[1] ?? "";
    const value = label.replace(/[().]/gu, "").toUpperCase().charCodeAt(0);

    if (value === previous + 1) {
      breaks.push(match.index + match[0].length - label.length);
      previous = value;
    }
  }

  return breaks.length === 1
    ? [line]
    : breaks.map((start, i) => segment(line, start, breaks[i + 1]));
}
