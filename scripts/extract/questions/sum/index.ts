import type { Extracted, Line } from "../../model";
import { segment } from "../text";
import { notation } from "./notation";

export function propositions(q: Extracted, lines: Line[]) {
  const values = numbers(lines);
  const first = values.find(
    (val, i) =>
      val.style &&
      val.number === 1 &&
      values.slice(i + 1).some((next) => val.style === next.style && next.number === 2),
  );
  const marks = values.filter((item) => item.style === (first?.style ?? ""));
  const start = marks.findIndex(
    (entry, i) => entry.number === 1 && marks[i + 1]?.number === 2,
  );

  if (start < 0) {
    q.statement = lines;
    q.issues.push("Conferir as proposições numéricas no caderno original.");

    return;
  }

  const groups = marks.slice(start);

  if (groups.some((item, i) => i > 0 && item.number <= (groups[i - 1]?.number ?? 0))) {
    q.statement = lines;
    q.issues.push("Há valores repetidos ou fora de ordem. Conferir as proposições.");

    return;
  }

  q.statement = lines.slice(0, groups[0]?.index);

  for (const [i, entry] of groups.entries()) {
    const line = lines[entry.index];

    if (!line) {
      continue;
    }

    const body = [
      segment(line, entry.length),
      ...lines.slice(entry.index + 1, groups[i + 1]?.index),
    ];
    q.parts.push({ label: entry.label, lines: body });
  }

  if (groups.length < 3 || groups.some((v, i) => v.number !== 2 ** i)) {
    q.issues.push("Conferir a sequência dos valores e possíveis proposições ausentes.");
  }

  if (q.parts.some((part) => !part.lines.some((line) => line.text))) {
    q.issues.push(
      "Há proposição sem texto. Conferir as figuras e a disposição original.",
    );
  }
}

export function numbers(lines: Line[]) {
  return lines.flatMap((line, index) => {
    const item = notation(line.text);

    return item ? [{ ...item, index }] : [];
  });
}
