import { isRow } from "../../runtime";

const lead =
  /^(?:A partir|Com base|Considerando|Considere|De acordo|Tendo em vista|Sobre|Analisando|Responda|Resolva|As respostas devem)\b/iu;
const endings = [
  /\bresponda:$/iu,
  /\b(?:responda|resolva|responder) (?:[aà]s questões|aos itens)(?: [(]a[)] e [(]b[)])?(?: a seguir| abaixo)?[.:]$/iu,
  /\bfaça o que se pede(?: a seguir| em a\) e b\))?[.:]$/iu,
  /^as respostas devem ser apresentadas em português\.$/iu,
  /(?:,| e)$/u,
];

export function moveInstruction(context: unknown[], statement: unknown[]) {
  const last = context.at(-1);
  const first = statement[0];

  if (
    !isRow(last) ||
    last.type !== "paragraph" ||
    last.role !== "body" ||
    typeof last.text !== "string" ||
    !isRow(first) ||
    first.type !== "subitems"
  ) {
    return { context, statement };
  }

  const split = instruction(last.text);

  if (!split) {
    return { context, statement };
  }

  const support = context.slice(0, -1);

  if (split.before) {
    support.push({ ...last, text: split.before });
  }

  return {
    context: support.length ? support : null,
    statement: [{ ...last, text: split.text }, ...statement],
  };
}

function instruction(paragraph: string) {
  const sentences = paragraph.trimEnd().split(/(?<=[.!?])\s+/u);
  const text = sentences.at(-1) ?? "";

  if (!lead.test(text) || !endings.some((end) => end.test(text))) {
    return undefined;
  }

  return { before: paragraph.slice(0, paragraph.lastIndexOf(text)).trimEnd(), text };
}
