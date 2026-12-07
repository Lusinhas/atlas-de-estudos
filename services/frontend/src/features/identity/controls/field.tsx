import { type InputHTMLAttributes, type ReactNode, useId } from "react";

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: ReactNode;
};

export function Field({ label, hint, ...input }: FieldProps) {
  const id = useId();
  const help = hint ? `${id}-hint` : undefined;

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} aria-describedby={help} {...input} />
      {hint && (
        <p className="hint" id={help}>
          {hint}
        </p>
      )}
    </div>
  );
}
