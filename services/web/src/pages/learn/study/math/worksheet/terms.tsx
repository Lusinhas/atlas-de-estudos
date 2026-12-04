import type { CSSProperties, KeyboardEvent } from "react";

import type { Division } from "../division/pattern";
import { number } from "./value";

interface Props {
  model: Division;
  at: number;
  select(at: number): void;
  target: string;
}

export function Coefficients({ model, at, select, target }: Props) {
  const { coefficients, powers } = model;
  const digits = Math.max(
    ...coefficients.map((value) => String(Math.abs(value)).length),
  );
  const style = {
    "--term-width": `${Math.max(3, 1.8 + digits * 0.7)}rem`,
  } as CSSProperties;

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    const buttons = event.currentTarget.querySelectorAll("button");
    const count = buttons.length;
    const positions: Partial<Record<string, number>> = {
      ArrowLeft: (at + count - 1) % count,
      ArrowRight: (at + 1) % count,
      Home: 0,
      End: count - 1,
    };
    const next = positions[event.key];

    if (next !== undefined) {
      event.preventDefault();
      select(next);
      buttons[next]?.focus();
    }
  }

  return (
    <div className="divisionTerms" style={style}>
      <div
        role="toolbar"
        aria-label="Termos do dividendo"
        aria-describedby={`${target}-terms`}
        onKeyDown={navigate}
      >
        {coefficients.map((value, i) => (
          <button
            key={powers[i]}
            type="button"
            aria-controls={target}
            aria-pressed={i === at}
            aria-label={`Coeficiente ${number(value)}, passo ${i + 1} de ${coefficients.length}`}
            aria-description={`Grau ${powers[i]}`}
            tabIndex={i === at ? 0 : -1}
            onClick={() => select(i)}
          >
            <Term value={value} power={powers[i] ?? 0} first={i === 0} />
          </button>
        ))}
      </div>
    </div>
  );
}

type TermProps = { value: number; power: number; first: boolean };

function Term({ value, power, first }: TermProps) {
  const sign = value < 0 ? "−" : first ? "" : "+";
  const coefficient = power && Math.abs(value) === 1 ? "" : Math.abs(value);

  return (
    <>
      {sign}
      {coefficient}
      {power > 0 && <i>x</i>}
      {power > 1 && <sup>{power}</sup>}
    </>
  );
}
