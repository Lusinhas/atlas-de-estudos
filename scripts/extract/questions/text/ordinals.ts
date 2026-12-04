import { type Line, ordinalHeading } from "../../model";

const ordinal = /^\d{1,3}\s*\.?\s*[ªaº°]$/iu;
const beginning = /^(\d{1,3}\s*\.?\s*[ªaº°]\s+)(q(?:u(?:e(?:s(?:t)?)?)?)?)$/iu;
const ending = /^(?:u?es?|s|st|t)?[aã]o$/iu;
const score = /^valor\s*:\s*\d+(?:[.,]\d+)?(?:\s+pontos?)?\s*$/iu;

export function ordinals(lines: Line[]) {
  const parts: Line[] = [];
  const headings = new Map<number, Line[]>();

  for (const line of lines) {
    const last = parts.at(-1);
    const merged = last && headingText(last, line);

    if (last && merged) {
      parts[parts.length - 1] = {
        ...last,
        text: merged,
        rich: merged,
        box: [last.box[0], last.box[1], line.box[2], line.box[3]],
      };
    } else {
      parts.push(line);
    }
  }

  for (const line of parts) {
    if (ordinalHeading.test(line.text)) {
      const page = headings.get(line.page) ?? [];
      page.push(line);
      headings.set(line.page, page);
    }
  }

  return parts.filter(
    (line) =>
      !score.test(line.text) ||
      !headings
        .get(line.page)
        ?.some(
          (mark) =>
            mark.box[2] <= line.box[0] + 2 && Math.abs(mark.box[3] - line.box[3]) <= 3,
        ),
  );
}

function headingText(first: Line, last: Line) {
  if (
    first.column !== last.column ||
    first.page !== last.page ||
    last.box[0] < first.box[0] ||
    Math.abs(last.box[0] - first.box[2]) > 1.5 * (first.box[3] - first.box[1]) ||
    Math.abs(first.box[3] - last.box[3]) > 2
  ) {
    return;
  }

  const text = [first.text, last.text].join(" ");

  if (ordinal.test(first.text) && ordinalHeading.test(text)) {
    return text;
  }

  const prefix = beginning.exec(first.text);
  const remainder = ending.test(last.text) && last.text.toUpperCase();

  if (prefix?.[2] && remainder) {
    const head = prefix[2].toUpperCase();
    const title = "QUESTÃO";

    if (
      title.startsWith(head) &&
      title.endsWith(remainder) &&
      head.length + remainder.length >= title.length
    ) {
      return prefix[1] + title;
    }
  }

  if (/^valor$/iu.test(first.text) && score.test(text)) {
    return text;
  }
}
