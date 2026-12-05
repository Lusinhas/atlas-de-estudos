import type { ContentBlock, QuestionDetailDto } from "@atlas/core";
import { graphicDirections } from "./direction";
import { grouped } from "./group";
import { hasProse, type Part, printedLabel, questionText } from "./labels";

type Question = Pick<QuestionDetailDto, "kind" | "statement">;

export function questionStatement({ kind, statement }: Question) {
  if (kind !== "discursiva") {
    return graphicDirections(statement);
  }

  const labels = new Map<number, Part>();

  for (let index = 0; index < statement.length; index++) {
    if (printedLabel(statement[index])?.label === "a") {
      const run = sequence(statement, index);
      const last = run.at(-1);

      for (const part of run) {
        labels.set(part.index, part);
      }

      index = last?.index ?? index;
    }
  }

  return graphicDirections(labels.size ? grouped(statement, labels) : statement);
}

function sequence(blocks: ContentBlock[], start: number) {
  const result: Part[] = [];
  const previous = blocks[start - 1];
  let directed = previous?.type === "paragraph" && questionText(previous.text);

  for (let index = start; index < blocks.length; index++) {
    const block = blocks[index];

    if (
      !block ||
      block.type === "heading" ||
      block.type === "subitems" ||
      block.type === "quote"
    ) {
      break;
    }

    if (block.type === "source") {
      return result.at(-1)?.index === index - 1 ? [] : valid(result, directed);
    }

    const part = printedLabel(block);

    if (!part) {
      continue;
    }

    if (part.label.charCodeAt(0) !== "a".charCodeAt(0) + result.length) {
      break;
    }

    result.push({ ...part, index });
    directed ||= block.type === "paragraph" && block.role === "question";
    directed ||= questionText(part.paragraph.text);
  }

  return valid(result, directed);
}

function valid(parts: Part[], directed: boolean) {
  if (!directed || parts.length < 2) {
    return [];
  }

  return parts.some(({ paragraph }) => hasProse(paragraph.text)) ? parts : [];
}
