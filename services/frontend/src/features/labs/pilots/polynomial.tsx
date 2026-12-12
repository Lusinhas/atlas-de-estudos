import { useState } from "react";
import { useAnimatedSize } from "~/ui/motion";

const coefficients = [2, -3, -8, 12];
const terms = ["2x³", "−3x²", "−8x", "+12"];

export function syntheticDivision(values: number[], root: number) {
  const sums: number[] = [];

  for (const value of values) {
    const previous = sums.at(-1) ?? 0;

    sums.push(value + previous * root);
  }

  return sums;
}

export function Polynomial() {
  const [selection, choose] = useState<number | null>(null);
  const step = selection ?? 0;
  const body = useAnimatedSize<HTMLDivElement>(step);

  return (
    <figure className="st-polynomial">
      <h3 className="st-label">Briot–Ruffini</h3>
      <p>Escolha um termo do dividendo.</p>
      <p>2x³ − 3x² − 8x + 12 dividido por x − 2 · Raiz 2</p>
      <div className="st-polynomial-terms">
        {terms.map((term, i) => (
          <button
            type="button"
            aria-pressed={step === i}
            onClick={() => i !== step && choose(i)}
            key={term}
          >
            {term}
          </button>
        ))}
      </div>
      <div ref={body} className="st-polynomial-result" aria-live="polite">
        <Step key={step} step={step} changed={selection !== null} />
      </div>
      <div className="actions">
        <button
          type="button"
          className="button small"
          disabled={step === 0}
          onClick={() => choose(step - 1)}
        >
          Passo anterior
        </button>
        <span className="st-label">Passo {step + 1} de 4</span>
        <button
          type="button"
          className="button small"
          disabled={step === 3}
          onClick={() => choose(step + 1)}
        >
          Próximo passo
        </button>
      </div>
      <p className="st-print">
        Somas obtidas · 2 → 1 → −6 → 0. Quociente 2x² + x − 6 e resto zero.
      </p>
    </figure>
  );
}

function Step({ step, changed }: { step: number; changed: boolean }) {
  const sums = syntheticDivision(coefficients, 2);
  const previous = sums[step - 1];
  const value = coefficients[step];

  return (
    <div className="st-polynomial-step" data-changed={changed || undefined}>
      <p>
        {step === 0
          ? "Copie o primeiro coeficiente, 2."
          : `Multiplique a soma anterior por 2 e adicione o coeficiente ${value}.`}
      </p>
      <strong>{step ? `${previous} × 2 + (${value}) = ${sums[step]}` : "2 → 2"}</strong>
      <p>Somas obtidas · {sums.slice(0, step + 1).join(" → ")}</p>
      {step === 3 && <p>Quociente: 2x² + x − 6. Resto: 0.</p>}
    </div>
  );
}
