import type { FormulaGuideDto } from "@atlas/core";

import { Inline } from "@/ui/material";
import { Icon } from "@/ui/symbols";
import { ExampleSolution, StartingPoint } from "../../reveal";

import { Diagram } from "./diagram";
import { Equations } from "./lines";

type Example = NonNullable<FormulaGuideDto["example"]>;

interface Props {
  example: Example;
  figureUrl?: string;
}

export function WorkedFormula({ example, figureUrl }: Props) {
  return (
    <section className="mathGuide workedFormula">
      <header className="workedHeader">
        <h2>
          <Icon name="book" size={19} /> Aplicando a fórmula
        </h2>
      </header>
      <p className="formulaPrompt">
        <Inline text={example.prompt} />
      </p>
      {example.figure && <Diagram figure={example.figure} url={figureUrl} />}
      <StartingPoint title="Por onde começar" text={example.method} />
      {(example.steps.length > 0 || example.answer) && (
        <ExampleSolution>
          <Equations equations={example.steps} notes={example.notes} />
          {example.answer && (
            <div className="formulaConclusion">
              <h3>
                <Icon name="check" size={17} /> Resposta
              </h3>
              <p>
                <Inline text={example.answer} />
              </p>
            </div>
          )}
        </ExampleSolution>
      )}
    </section>
  );
}
