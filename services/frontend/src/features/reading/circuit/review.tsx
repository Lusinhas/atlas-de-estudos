import type { Lab } from "~/features/reading/experiment";
import { Toast } from "~/ui/elements";
import { Meter } from "./meter";

export function Review({ lab, next }: { lab: Lab; next: () => void }) {
  const { base, trial, change } = lab;

  return (
    <>
      <Meter
        base={base}
        volts={trial.volts}
        ohms={trial.ohms}
        setVolts={(volts) => change({ volts })}
        setOhms={(ohms) => change({ ohms })}
      />
      <label className="st-pilot-reason">
        <span className="label">
          Como a comparação entre I = U/R e sua previsão explica o resultado?
        </span>
        <textarea
          value={trial.reason}
          onChange={(e) => change({ reason: e.target.value })}
        />
      </label>
      {!lab.compared ? (
        <button
          type="button"
          className="button"
          disabled={!trial.reason.trim()}
          onClick={lab.save}
        >
          Comparar com a explicação
        </button>
      ) : (
        <Outcome
          matched={trial.prediction === base.answer}
          reading={base.reading}
          next={next}
        />
      )}
      <Toast message={lab.error} tone="error" dismiss={lab.dismiss} />
    </>
  );
}

function Outcome({
  matched,
  reading,
  next,
}: {
  matched: boolean;
  reading: string;
  next: () => void;
}) {
  return (
    <>
      <p className="notice" role="status">
        {matched
          ? "Sua previsão corresponde à situação proposta."
          : "Compare sua previsão com as medidas da situação proposta."}{" "}
        {reading}
      </p>
      <button type="button" className="button" onClick={next}>
        Experimentar outro circuito
      </button>
    </>
  );
}
