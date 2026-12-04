import type { Extracted, Kind, Line } from "../model";
import { type Anchor, anchors, anomalies } from "./anchors";
import { sections } from "./body";
import { propositions } from "./sum";
import { attach, supports } from "./support";
import { headings, segment } from "./text";

interface Options {
  kind: Kind;
  expected?: number;
}

type Support = ReturnType<typeof supports>[number];

export function questions(source: Line[], options: Options): Extracted[] {
  const lines = headings(source);
  const marks = anchors(lines, options.expected, options.kind);
  const first = marks[0];

  if (!first) {
    return [];
  }

  const pending = supports(lines.slice(0, first.index), first.number);
  const results: Extracted[] = [];

  for (const [i, mark] of marks.entries()) {
    const next = marks[i + 1];
    const between = lines.slice(mark.index + 1, next?.index);
    const extra = next ? supports(between, next.number) : [];
    const end = extra[0]?.index;
    const body = between.slice(0, end);
    const opening = lines[mark.index];

    if (opening && mark.offset < opening.text.length) {
      body.unshift(segment(opening, mark.offset));
    }

    results.push(record(mark, body, pending, options.kind));
    pending.push(...extra);
  }

  anomalies(results);

  return results;
}

function record(mark: Anchor, body: Line[], pending: Support[], kind: Kind) {
  const current = pending.filter(
    (group) => group.uncertain || group.targets.includes(mark.number),
  );
  const q: Extracted = {
    number: mark.number,
    label: mark.label,
    choices: [],
    parts: [],
    statement: [],
    context: [],
    issues: [],
  };

  for (const group of current) {
    group.targets = group.targets.filter((number) => number > mark.number);
  }

  const keep = pending.filter((group) => !group.uncertain && group.targets.length);
  pending.splice(0, pending.length, ...keep);

  if (current.some((group) => group.uncertain)) {
    q.issues.push("Conferir a quais questões se aplica o material compartilhado.");
  }

  if (kind === "sum") {
    propositions(q, body);
  } else {
    sections(q, body, kind);
  }

  attach(q, current);

  return q;
}
