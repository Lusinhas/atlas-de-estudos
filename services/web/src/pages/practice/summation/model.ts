import type { ContentBlock, QuestionDetailDto } from "@atlas/core";

import { formatSum, normalized } from "./selection";

type Question = Pick<
  QuestionDetailDto,
  "kind" | "metadata" | "choices" | "answer" | "statement"
>;
type Propositions = Extract<ContentBlock, { type: "subitems" }>["items"];
const answerPattern = /^(\d{1,3})(?:\s*\(\s*(\d+(?:\s*\+\s*\d+)*)\s*\))?\s*\.?$/u;

export interface Summation {
  lead: ContentBlock[];
  items: Propositions;
  codes: string[];
  key: string | null;
}

export function summation(question: Question): Summation | undefined {
  if (question.kind === "redacao" || question.choices.length) {
    return;
  }

  const block = question.statement.at(-1);

  if (block?.type !== "subitems" || block.items.length < 2 || block.items.length > 7) {
    return;
  }

  const codes = block.items.map(({ label }) => label.trim());

  if (!codes.every((code, i) => /^\d{1,3}$/u.test(code) && Number(code) === 2 ** i)) {
    return;
  }

  const format = String(question.metadata.originalFormat ?? "").trim();
  const marked = /^somat[oó]ri[oa]$/iu.test(format);
  const printed = answerPattern.exec(question.answer?.trim() ?? "");
  const parts = printed?.[2]?.split(/\s*\+\s*/u);
  const value = printed?.[1] && normalized(printed[1], codes);
  const recorded = question.metadata.correctAssertionCodes;
  const sameTotal = (values: unknown) =>
    Array.isArray(values) &&
    values.every((code) => typeof code === "string" && codes.includes(code)) &&
    new Set(values).size === values.length &&
    formatSum(values) === value;

  if (!marked && (format || !value || !(sameTotal(parts) || sameTotal(recorded)))) {
    return;
  }

  const valid =
    value &&
    (!parts || sameTotal(parts)) &&
    (recorded === undefined || sameTotal(recorded));

  return {
    lead: question.statement.slice(0, -1),
    items: block.items,
    codes,
    key: valid ? value : null,
  };
}
