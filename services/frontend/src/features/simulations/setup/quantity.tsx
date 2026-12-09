import { type ChangeEvent, type ReactNode, useId, useState } from "react";
import { Icon } from "~/ui/elements";
import { useAnimatedSize } from "~/ui/motion";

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
  limit: string;
  error?: string;
}

export function Quantity(props: Props) {
  const { name, label, subject, maximum, value, disabled } = props;
  const input = useId();
  const [capped, cap] = useState(false);
  const amount = value ? Number(value) : Number.NaN;
  const flagged = !!props.error || capped;
  const note = props.error || (capped ? props.limit : props.hint);
  const tone = props.error ? "error" : capped ? "limit" : "hint";
  const room = useAnimatedSize<HTMLDivElement>(`${tone}:${note ?? ""}`);
  const change = (text: string) => {
    cap(false);
    props.change(text);
  };
  const adjust = (step: number) => {
    const current = Number.isFinite(amount) ? Math.round(amount) : 1;
    change(String(Math.min(maximum, Math.max(1, current + step))));
  };
  const type = (event: ChangeEvent<HTMLInputElement>) => {
    const typed = event.target.value;

    if (Number(typed) > maximum) {
      props.change(String(maximum));
      cap(true);
      return;
    }

    change(typed);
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
            aria-invalid={!!props.error || undefined}
            aria-describedby={note ? `${input}-dica` : undefined}
            onChange={type}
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
        {props.presets && (
          <Presets {...props} change={change} presets={props.presets} />
        )}
      </div>
      <div ref={room} className="sim-quantity-note">
        {note && (
          <p
            key={tone}
            id={`${input}-dica`}
            className={flagged ? "field-error" : "hint"}
            role={flagged ? "status" : undefined}
          >
            {flagged && <Icon name="alert" size={16} />}
            {note}
          </p>
        )}
      </div>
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
