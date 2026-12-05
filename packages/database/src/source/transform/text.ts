import { type ContentBlock, plainTextFromBlocks } from "@atlas/core";
import type { Question } from "../contracts";

export function plainText(blocks: ContentBlock[] | null): string {
  return plainTextFromBlocks(blocks ?? []);
}

type SearchableQuestion = Pick<Question, "statement" | "context"> & {
  choices: readonly Pick<Question["choices"][number], "content">[];
};

export function questionText(question: SearchableQuestion) {
  const choices = question.choices.map((choice) => choice.content);

  return [question.statement, question.context, ...choices]
    .map(plainText)
    .filter(Boolean)
    .join(" ");
}
