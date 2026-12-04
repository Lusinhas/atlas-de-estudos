import type { Extracted, Line } from "../../model";

export interface Support {
  index: number;
  lines: Line[];
  targets: number[];
  uncertain: boolean;
  announcement: number;
  inspected?: boolean;
}

const citation =
  /^\(?\s*(?:adaptad[oa]|fonte|dispon[ií]vel em|extra[ií]d[oa]|acesso em|https?:\/\/|www\.)\b/iu;
const command =
  /^(?:no texto|nos textos|na imagem|na figura|o trecho|esse trecho|a express[ãa]o|assinale|com base|considerando|de acordo|a partir|segundo o texto|qual|quais|identifique|explique|o que)\b/iu;

export function attach(question: Extracted, groups: Support[]) {
  const empty = groups.filter((group) => group.lines.length === group.announcement);
  const last = empty.at(-1);

  if (last && !last.inspected) {
    const boundary = endOfSource(question.statement);

    if (boundary > 0) {
      last.lines = [...last.lines, ...question.statement.splice(0, boundary)];
    }

    last.inspected = true;
  }

  question.context = groups.flatMap((group) => group.lines);

  if (empty.some((group) => group.lines.length === group.announcement)) {
    question.issues.push("Conferir o material de apoio anunciado antes do enunciado.");
  }
}

function endOfSource(lines: Line[]) {
  for (let i = lines.length - 1; i > 0; i--) {
    const candidate = lines[i];

    if (!candidate || !command.test(candidate.text)) {
      continue;
    }

    const recent = lines.slice(Math.max(0, i - 5), i);
    const quoted = recent.findLast((line) => citation.test(line.text));
    const before = recent.at(-1);

    if (
      quoted &&
      before &&
      (quoted.block === before.block || /(?:\)|\d{4}\.?)$/u.test(before.text.trim()))
    ) {
      return i;
    }
  }

  return 0;
}
