import { useEffect, useRef, useState } from "react";
import { AtlasIcon, Toast } from "~/ui/elements";
import { CircuitDiagram } from "./diagram";
import { circuits, current, record } from "./experiment";
import { Meter, Outcome } from "./meter";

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

function Experiment({
  id,
  round,
  next,
  arrived,
}: {
  id: string;
  round: number;
  next: () => void;
  arrived: boolean;
}) {
  const base = circuits[round];
  const [prediction, predict] = useState("");
  const [tested, test] = useState(false);
  const [volts, setVolts] = useState(base.volts);
  const [ohms, setOhms] = useState(base.ohms);
  const [reason, write] = useState("");
  const [compared, compare] = useState(false);
  const [error, setError] = useState("");
  const body = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (arrived) {
      body.current?.focus();
    }
  }, [arrived]);

  async function save() {
    try {
      await record(id, round, { prediction, volts, ohms, reason });
      setError("");
      compare(true);
      body.current?.focus();
    } catch {
      setError("Não foi possível guardar a experiência. Tente novamente.");
    }
  }

  function run() {
    body.current?.focus();
    test(true);
    setVolts(base.final[0]);
    setOhms(base.final[1]);
  }

  return (
    <section className="window st-pilot">
      <header className="st-head">
        <h2>
          <AtlasIcon name="adjust" size={16} />
          Experimente a lei de Ohm
        </h2>
      </header>
      <div ref={body} className="st-pilot-body" tabIndex={-1}>
        <p>
          Uma fonte ideal de {base.volts} V está ligada a um resistor de {base.ohms} Ω.
          A corrente inicial é {current(base.volts, base.ohms)} A. Considere a
          temperatura constante.
        </p>
        <CircuitDiagram volts={volts} ohms={ohms} amps={current(volts, ohms)} />
        <fieldset disabled={tested}>
          <legend>O que acontece com a corrente ao {base.question}?</legend>
          {choices.map((choice) => (
            <label key={choice}>
              <input
                type="radio"
                name="ohm"
                checked={prediction === choice}
                onChange={() => predict(choice)}
              />
              {choice}
            </label>
          ))}
        </fieldset>
        {!tested ? (
          <button
            type="button"
            className="button primary"
            disabled={!prediction}
            onClick={run}
          >
            Registrar previsão e testar
          </button>
        ) : (
          <>
            <Meter
              base={base}
              volts={volts}
              ohms={ohms}
              setVolts={setVolts}
              setOhms={setOhms}
            />
            <label className="st-pilot-reason">
              <span className="label">
                Como a comparação entre I = U/R e sua previsão explica o resultado?
              </span>
              <textarea value={reason} onChange={(e) => write(e.target.value)} />
            </label>
            {!compared ? (
              <button
                type="button"
                className="button"
                disabled={!reason.trim()}
                onClick={save}
              >
                Comparar com a explicação
              </button>
            ) : (
              <Outcome
                matched={prediction === base.answer}
                reading={base.reading}
                next={next}
              />
            )}
            <Toast message={error} tone="error" dismiss={() => setError("")} />
          </>
        )}
      </div>
    </section>
  );
}
