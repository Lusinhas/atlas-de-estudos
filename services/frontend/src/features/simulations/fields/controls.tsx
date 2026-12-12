import type { ChangeEvent } from "react";
import { Icon } from "~/ui/elements";

interface Stepper {
  id: string;
  name: string;
  subject: string;
  maximum: number;
  value: string;
  amount: number;
  disabled?: boolean;
  invalid: boolean;
  described?: string;
  adjust: (step: number) => void;
  type: (event: ChangeEvent<HTMLInputElement>) => void;
}

export interface Shortcuts {
  values: number[];
  unit: string;
  limit?: number;
}

interface Presets {
  presets: Shortcuts;
  value: string;
  subject: string;
  disabled?: boolean;
  change: (text: string) => void;
}

export function Stepper(props: Stepper) {
  const { subject, maximum, amount, disabled, adjust } = props;

  return (
    <div className="sim-stepper">
      <button
        type="button"
        aria-label={`Reduzir ${subject}`}
        disabled={disabled || amount <= 1}
        onClick={() => adjust(-1)}
      >
        <Icon name="minus" size={16} />
      </button>
      <input
        id={props.id}
        name={props.name}
        type="number"
        inputMode="numeric"
        min={1}
        max={maximum}
        required
        disabled={disabled}
        value={props.value}
        aria-invalid={props.invalid || undefined}
        aria-describedby={props.described}
        onChange={props.type}
      />
      <button
        type="button"
        aria-label={`Aumentar ${subject}`}
        disabled={disabled || amount >= maximum}
        onClick={() => adjust(1)}
      >
        <Icon name="plus" size={16} />
      </button>
    </div>
  );
}

export function Presets({ presets, value, change, disabled, subject }: Presets) {
  const { unit, limit } = presets;
  const values = presets.values.filter((option) => !limit || option <= limit);

  if (!values.length) {
    return null;
  }

  return (
    <fieldset className="segmented sim-presets" aria-label={`Atalhos para ${subject}`}>
      {values.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={value === String(option)}
          aria-label={`${option} ${unit}`}
          disabled={disabled}
          onClick={() => change(String(option))}
        >
          {option}
        </button>
      ))}
    </fieldset>
  );
}
