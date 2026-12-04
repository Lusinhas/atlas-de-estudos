import { contentBlockSchema, joinSourceContinuation } from "@atlas/core";

import { isRow, type Row } from "../../runtime";

export function withSourceCredit(question: Row) {
  const { context, statement } = question;

  if (!Array.isArray(context) || !Array.isArray(statement) || statement.length < 2) {
    return question;
  }

  const last = context.at(-1);
  const next = statement[0];

  if (
    !isRow(last) ||
    last.type !== "source" ||
    !isRow(next) ||
    next.type !== "paragraph"
  ) {
    return question;
  }

  const source = contentBlockSchema.safeParse(last);
  const paragraph = contentBlockSchema.safeParse(next);
  const joined = joinSourceContinuation(source.data, paragraph.data);

  if (!joined) {
    return question;
  }

  return {
    ...question,
    context: [...context.slice(0, -1), { ...last, text: joined.text }],
    statement: statement.slice(1),
  };
}
