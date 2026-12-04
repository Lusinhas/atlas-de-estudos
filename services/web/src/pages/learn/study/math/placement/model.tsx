import type { FractionModelDto } from "@atlas/core";

import type { Insert, ReadingPart } from "../../types";
import { modelAnchor, Strips } from "../model";

export function withModel(parts: ReadingPart[], model: FractionModelDto) {
  const labels = new Set([model.caption, model.equivalent?.caption]);
  const cleaned = withoutCaptions(parts, labels);
  const intro = cleaned.findIndex(
    (part) =>
      part.kind === "chapter" &&
      part.style === "theory" &&
      part.blocks.some((block) => block.type === "paragraph"),
  );
  const owner = cleaned[intro];

  if (owner?.kind === "chapter") {
    cleaned[intro] = { ...owner, fractionModel: model };

    return cleaned;
  }

  const visual: Insert = {
    kind: "study",
    ...modelAnchor,
    content: <Strips model={model} />,
  };

  return [visual, ...cleaned];
}

function withoutCaptions(parts: ReadingPart[], labels: Set<string | undefined>) {
  return parts.map((part) => {
    if (part.kind !== "chapter") {
      return part;
    }

    const blocks = part.blocks.filter(
      (b) => b.type !== "paragraph" || !labels.has(b.text),
    );

    return { ...part, blocks };
  });
}
