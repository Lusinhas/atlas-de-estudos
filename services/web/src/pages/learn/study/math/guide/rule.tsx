import type { FormulaGuideDto } from "@atlas/core";

import { Inline } from "@/ui/material";
import { Symbols } from "../notation";
import { Equations } from "./lines";

export function Rule({ guide }: { guide: FormulaGuideDto }) {
  return (
    <section className="mathGuide">
      <h2>Fórmulas da aula</h2>
      <p className="formulaIdea">
        <Inline text={guide.idea} />
      </p>
      <Equations equations={guide.equations} notes={guide.notes} />
      <Symbols entries={guide.symbols} />
    </section>
  );
}
