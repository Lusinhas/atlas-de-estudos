import type { AssetDto, FormulaGuideDto } from "@atlas/core";
import { Material } from "../../../ui/material/content/blocks";
import { WorkedFormula } from "../../learn/study/math/guide";
import { Strips } from "../../learn/study/math/model";
import type { ReadingPart } from "../../learn/study/types";

interface Props {
  part: ReadingPart;
  assets: AssetDto[];
  guide?: FormulaGuideDto | null;
}

export function OfflinePart({ part, assets, guide }: Props) {
  if (part.kind === "study") {
    const example = guide?.example;

    if (part.id === "exemplo-formulas" && example?.figure?.assetKey) {
      const url = assets.find((asset) => asset.key === example.figure?.assetKey)?.url;

      return <WorkedFormula example={example} figureUrl={url} />;
    }

    return part.content;
  }

  if (part.kind === "references") {
    return null;
  }

  return (
    <section>
      {part.title && <h3>{part.exampleTitle ?? part.exerciseTitle ?? part.title}</h3>}
      <Material blocks={part.blocks} assets={assets} />
      {part.fractionModel && <Strips model={part.fractionModel} />}
    </section>
  );
}
