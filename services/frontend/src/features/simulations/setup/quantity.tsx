import { type ReactNode, useId } from "react";
import { Icon } from "~/ui/elements";

interface Props {
  name: string;
  label: string;
  subject: string;
  maximum: number;
  value: string;
  change: (text: string) => void;
  disabled?: boolean;
  presets?: { values: number[]; unit: string; limit?: number };
  hint?: ReactNode;
}

export function Quantity(props: Props) {
  const { name, label, subject, maximum, value, change, disabled, hint } = props;
  const input = useId();
  const amount = value ? Number(value) : Number.NaN;
  const adjust = (step: number) => {
    const current = Number.isFinite(amount) ? Math.round(amount) : 1;
    change(String(Math.min(maximum, Math.max(1, current + step))));
  };

  return (
    <div className="sim-quantity">
      <label className="label" htmlFor={input}>
        {label}
      </label>
      <div className="sim-quantity-controls">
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
            id={input}
            name={name}
            type="number"
            inputMode="numeric"
            min={1}
            max={maximum}
            required
            disabled={disabled}
            value={value}
            aria-describedby={hint ? `${input}-dica` : undefined}
            onChange={(event) => change(event.target.value)}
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
        {props.presets && <Presets {...props} presets={props.presets} />}
      </div>
      {hint && (
        <p id={`${input}-dica`} className="hint">
          {hint}
        </p>
      )}
    </div>
  );
}

function Presets({
  presets,
  value,
  change,
  disabled,
  subject,
}: Props & {
  presets: NonNullable<Props["presets"]>;
}) {
  const { unit, limit } = presets;
  const values = presets.values.filter((option) => !limit || option <= limit);

  if (!values.length) {
    return null;
  }

  return (
    <fieldset className="sim-presets">
      <legend className="visually-hidden">Atalhos para {subject}</legend>
      {values.map((option) => (
        <button
          key={option}
          type="button"
          className="chip"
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
