import { type InputHTMLAttributes, type ReactNode, useId } from "react";

export interface Wrapper {
  id: string;
  label: string;
  span?: string;
  hint?: string;
}

type FieldProps = InputHTMLAttributes<HTMLInputElement> & Omit<Wrapper, "id">;

export function Control({
  id,
  label,
  span,
  hint,
  children,
}: Wrapper & { children: ReactNode }) {
  return (
    <div className={span ? `field ${span}` : "field"}>
      <label htmlFor={id}>{label}</label>
      {children}
      {hint && (
        <p className="hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
    </div>
  );
}

export function Field({ label, span, hint, ...input }: FieldProps) {
  const id = useId();

  return (
    <Control id={id} label={label} span={span} hint={hint}>
      <input id={id} aria-describedby={hint ? `${id}-hint` : undefined} {...input} />
    </Control>
  );
}
