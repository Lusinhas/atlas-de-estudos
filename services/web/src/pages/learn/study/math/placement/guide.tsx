import type { FormulaGuideDto } from "@atlas/core";

import type { Insert, ReadingPart } from "../../types";
import { Rule, WorkedFormula } from "../guide";
import { copiedText, exampleAnchor, guideBlock, ruleAnchor } from "./match";

export function withGuide(
  parts: ReadingPart[],
  guide: FormulaGuideDto,
  worked: boolean,
  anchors: string[] = [],
) {
  const example = guide.example;
  const isAnchor = worked ? exampleAnchor : ruleAnchor;
  const names = copiedText(guide);
  const insert: Insert = {
    kind: "study",
    id: worked ? "exemplo-formulas" : "formulas-da-aula",
    title: worked ? "Aplicando a fórmula" : "Fórmulas da aula",
    content:
      worked && example ? <WorkedFormula example={example} /> : <Rule guide={guide} />,
  };
  const output: ReadingPart[] = [];
  const aliases = new Set(anchors);
  let position = -1;

  for (const part of parts) {
    const marked = part.kind === "chapter" && part.appendTo === insert.id;
    const anchor =
      part.kind === "chapter" && part.blocks.some((block) => isAnchor(block, guide));

    if (part.kind !== "chapter" || (!marked && !anchor)) {
      output.push(part);
      continue;
    }

    const blocks = part.blocks.filter((block) => !guideBlock(block, guide, names));

    if (blocks.length) {
      output.push({ ...part, blocks });
    } else {
      for (const id of [part.id, part.anchor, ...(part.aliases ?? [])]) {
        if (id && id !== insert.id) {
          aliases.add(id);
        }
      }
    }

    if (position < 0) {
      position = output.length;
    }
  }

  output.splice(position < 0 ? output.length : position, 0, {
    ...insert,
    aliases: Array.from(aliases),
  });

  return output;
}
