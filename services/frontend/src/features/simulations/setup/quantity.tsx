import { Minus, Plus } from "lucide-react";
import { useId, useState } from "react";

interface Props {
  name: string;
  label: string;
  subject: string;
  maximum: number;
  initial: number;
  disabled?: boolean;
}

export function Quantity({ name, label, subject, initial, maximum, disabled }: Props) {
  const input = useId();
  const [text, set] = useState(String(initial));
  const value = text ? Number(text) : Number.NaN;

  function adjust(change: number) {
    const current = Number.isFinite(value) ? Math.round(value) : initial;
    set(String(Math.min(maximum, Math.max(1, current + change))));
  }

  return (
    <div className="sim-quantity">
      <label htmlFor={input}>{label}</label>
      <div className="sim-stepper">
        <button
          type="button"
          aria-label={`Reduzir ${subject}`}
          disabled={disabled || value <= 1}
          onClick={() => adjust(-1)}
        >
          <Minus size={16} aria-hidden="true" />
        </button>
        <input
          id={input}
          name={name}
          type="number"
          inputMode="numeric"
          min={1}
          max={maximum}
          required
          disabled={disabled}
          value={text}
          onChange={(event) => set(event.target.value)}
        />
        <button
          type="button"
          aria-label={`Aumentar ${subject}`}
          disabled={disabled || value >= maximum}
          onClick={() => adjust(1)}
        >
          <Plus size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
