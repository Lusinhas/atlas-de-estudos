import type { FormulaRelationDto } from "@atlas/core";

import { Formula, Inline } from "@/ui/material";
import { Symbols } from "./symbols";

export function Relation({ relation }: { relation: FormulaRelationDto }) {
  return (
    <figure className="mathGuide formulaRelation">
      <h2>Leia a relação</h2>
      <Formula tex={relation.tex} display />
      <p className="relationReading">
        <Inline text={relation.spoken} />
      </p>
      <Symbols entries={relation.terms} />
      <figcaption>
        <Inline text={relation.interpretation} />
      </figcaption>
    </figure>
  );
}
