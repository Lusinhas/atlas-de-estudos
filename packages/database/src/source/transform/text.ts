import { type ContentBlock, plainTextFromBlocks } from "@atlas/core";
import type { Question } from "../contracts";

export function plainText(blocks: ContentBlock[] | null): string {
  return plainTextFromBlocks(blocks ?? []);
}

export function questionText(
  question: Pick<Question, "statement" | "context" | "choices">,
) {
  const choices = question.choices.map((choice) => choice.content);

  return [question.statement, question.context, ...choices]
    .map(plainText)
    .filter(Boolean)
    .join(" ");
}
