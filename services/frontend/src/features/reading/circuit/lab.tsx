import { useState } from "react";
import { current, useExperiment } from "~/features/reading/experiment";
import { AtlasIcon } from "~/ui/elements";
import { CircuitDiagram } from "./diagram";
import { Review } from "./review";

interface Props {
  id: string;
  round: number;
  next: () => void;
  arrived: boolean;
}

const choices = ["Dobra", "Cai pela metade", "Permanece igual"];

export function Circuit({ id }: { id: string }) {
  const [round, switchRound] = useState(0);
  const [moved, setMoved] = useState(false);

  function next() {
    setMoved(true);
    switchRound(1 - round);
  }

  return <Experiment key={round} id={id} round={round} next={next} arrived={moved} />;
}

function Experiment({ id, round, next, arrived }: Props) {
  const lab = useExperiment(id, round, arrived);
  const { base, trial, change } = lab;

  return (
    <section className="st-panel st-pilot">
      <header className="st-head">
        <h2>
          <AtlasIcon name="adjust" size={16} />
          Experimente a lei de Ohm
        </h2>
      </header>
      <div ref={lab.body} className="st-pilot-body" tabIndex={-1}>
        <p>
          Uma fonte ideal de {base.volts} V está ligada a um resistor de {base.ohms} Ω.
          A corrente inicial é {current(base.volts, base.ohms)} A. Considere a
          temperatura constante.
        </p>
        <CircuitDiagram
          volts={trial.volts}
          ohms={trial.ohms}
          amps={current(trial.volts, trial.ohms)}
        />
        <fieldset disabled={lab.tested}>
          <legend>O que acontece com a corrente ao {base.question}?</legend>
          {choices.map((choice) => (
            <label key={choice}>
              <input
                type="radio"
                name="ohm"
                checked={trial.prediction === choice}
                onChange={() => change({ prediction: choice })}
              />
              {choice}
            </label>
          ))}
        </fieldset>
        {!lab.tested ? (
          <button
            type="button"
            className="button primary"
            disabled={!trial.prediction}
            onClick={lab.run}
          >
            Registrar previsão e testar
          </button>
        ) : (
          <Review lab={lab} next={next} />
        )}
      </div>
    </section>
  );
}
