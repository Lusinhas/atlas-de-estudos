import { useId, useState } from "react";
import { Formula } from "@/ui/material/content/formula";
import { Icon } from "@/ui/symbols";
import { Coefficients } from "../worksheet";
import { DivisionHeading } from "./heading";
import { type Division, division, polynomial } from "./pattern";
import { Ledger, Step } from "./steps";

export function guidedDivision(tex: string, proseAfter?: boolean) {
  const model = division(tex);

  return model ? (
    <DivisionGuide key={tex} model={model} proseAfter={proseAfter} />
  ) : null;
}

function DivisionGuide({
  model,
  proseAfter,
}: {
  model: Division;
  proseAfter?: boolean;
}) {
  const [at, select] = useState(0);
  const target = useId();
  const count = model.sums.length;
  const last = at === count - 1;

  return (
    <figure className="divisionGuide" data-prose-after={proseAfter || undefined}>
      <DivisionHeading model={model} hint={`${target}-terms`} />
      <Coefficients model={model} at={at} select={select} target={target} />
      <div id={target} className="divisionMethod" aria-live="polite" aria-atomic="true">
        <div key={at} className="divisionInstruction">
          <Step at={at} model={model} />
        </div>
        <Ledger model={model} at={at} />
      </div>
      <div className="divisionTranscript">
        {model.powers.map((power, i) => (
          <div key={power}>
            <b>Passo {i + 1}</b>
            <Step model={model} at={i} />
          </div>
        ))}
      </div>
      <div className="divisionResult" data-pending={!last || undefined}>
        <div className="divisionReveal">
          <div className="divisionAnswerPair">
            <div>
              <span>Quociente</span>
              <Formula display={false} tex={polynomial(model.sums.slice(0, -1))} />
            </div>
            <div>
              <span>Resto</span>
              <Formula display={false} tex={String(model.sums.at(-1))} />
            </div>
          </div>
        </div>
      </div>
      <div className="divisionNavigation">
        <small>
          Passo {at + 1} de {count}
        </small>
        <fieldset className="divisionButtons" aria-label="Percorrer a divisão">
          <button
            type="button"
            className="button light compact"
            aria-label="Passo anterior"
            aria-controls={target}
            disabled={at === 0}
            onClick={() => select(at - 1)}
          >
            <Icon name="back" size={16} />
          </button>
          <button
            type="button"
            className="button primary compact"
            aria-controls={target}
            onClick={() => select(last ? 0 : at + 1)}
          >
            {last ? "Recomeçar" : "Próximo passo"}
            <Icon name={last ? "history" : "arrow"} size={16} />
          </button>
        </fieldset>
      </div>
    </figure>
  );
}
