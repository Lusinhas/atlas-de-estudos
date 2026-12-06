import { useState } from "react";
import { saveRecord } from "~/features/notebook/local";
import { Toast } from "~/ui/elements";
import { CircuitDiagram } from "./diagram";
import { circuits, current } from "./experiment";
import { Meter } from "./meter";

export function Circuit({ id }: { id: string }) {
  const [round, switchRound] = useState(0);
  return (
    <Experiment key={round} id={id} round={round} next={() => switchRound(1 - round)} />
  );
}

function Experiment({
  id,
  round,
  next,
}: {
  id: string;
  round: number;
  next: () => void;
}) {
  const base = circuits[round];
  const [prediction, predict] = useState("");
  const [tested, test] = useState(false);
  const [volts, setVolts] = useState(base.volts);
  const [ohms, setOhms] = useState(base.ohms);
  const [reason, write] = useState("");
  const [compared, compare] = useState(false);
  const [error, setError] = useState("");
  async function save() {
    try {
      await saveRecord("setting", `circuit:${id}:${round}`, {
        prediction,
        volts,
        ohms,
        current: volts / ohms,
        reason,
        round,
      });
      setError("");
      compare(true);
    } catch {
      setError("Não foi possível guardar a experiência. Tente novamente.");
    }
  }

  return (
    <section className="st-paper st-pilot">
      <h2>Experimente a lei de Ohm</h2>
      <p>
        Uma fonte ideal de {base.volts} V está ligada a um resistor de {base.ohms} Ω. A
        corrente inicial é {current(base.volts, base.ohms)} A. Considere a temperatura
        constante.
      </p>
      <CircuitDiagram volts={volts} ohms={ohms} amps={current(volts, ohms)} />
      <fieldset disabled={tested}>
        <legend>O que acontece com a corrente ao {base.question}?</legend>
        {["Dobra", "Cai pela metade", "Permanece igual"].map((choice) => (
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
          className="st-btn st-primary"
          disabled={!prediction}
          onClick={() => {
            test(true);
            setVolts(base.final[0]);
            setOhms(base.final[1]);
          }}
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
          <label>
            Como a comparação entre I = U/R e sua previsão explica o resultado?
            <textarea value={reason} onChange={(e) => write(e.target.value)} />
          </label>
          {!compared ? (
            <button
              type="button"
              className="st-btn"
              disabled={!reason.trim()}
              onClick={save}
            >
              Comparar com a explicação
            </button>
          ) : (
            <>
              <p role="status">
                {prediction === base.answer
                  ? "Sua previsão corresponde à situação proposta."
                  : "Compare sua previsão com as medidas da situação proposta."}{" "}
                {base.reading}
              </p>
              <button type="button" className="st-btn" onClick={next}>
                Experimentar outro circuito
              </button>
            </>
          )}
          <Toast message={error} tone="error" dismiss={() => setError("")} />
        </>
      )}
    </section>
  );
}
