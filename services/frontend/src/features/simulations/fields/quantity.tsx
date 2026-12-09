import { type ChangeEvent, type ReactNode, useId, useState } from "react";
import { Icon } from "~/ui/elements";
import { useAnimatedSize } from "~/ui/motion";
import { Presets, type Shortcuts, Stepper } from "./controls";

interface Props {
  name: string;
  label: string;
  subject: string;
  maximum: number;
  value: string;
  change: (text: string) => void;
  disabled?: boolean;
  presets?: Shortcuts;
  hint?: ReactNode;
  limit: string;
  error?: string;
}

export function Quantity(props: Props) {
  const { label, maximum, value } = props;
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
        <Stepper
          {...props}
          id={input}
          amount={amount}
          invalid={!!props.error}
          described={note ? `${input}-dica` : undefined}
          adjust={adjust}
          type={type}
        />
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
