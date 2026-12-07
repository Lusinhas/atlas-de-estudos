import { type InputHTMLAttributes, type ReactNode, useId } from "react";
import { Icon } from "~/ui/elements";

export interface Wrapper {
  id: string;
  label: string;
  span?: string;
  hint?: string;
  problem?: string;
}

type FieldProps = InputHTMLAttributes<HTMLInputElement> & Omit<Wrapper, "id">;

export function Control({
  id,
  label,
  span,
  hint,
  problem,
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
      {problem && <Problem id={`${id}-problem`} message={problem} />}
    </div>
  );
}

export function Field({ label, span, hint, problem, ...input }: FieldProps) {
  const id = useId();

  return (
    <Control id={id} label={label} span={span} hint={hint} problem={problem}>
      <input id={id} {...described(id, hint, problem)} {...input} />
    </Control>
  );
}

export function Problem({ id, message }: { id: string; message: string }) {
  return (
    <p className="field-problem" id={id}>
      <Icon name="alert" size={16} />
      <span>{message}</span>
    </p>
  );
}

export function described(id: string, hint?: string, problem?: string) {
  const parts = [hint && `${id}-hint`, problem && `${id}-problem`].filter(Boolean);

  return {
    "aria-describedby": parts.join(" ") || undefined,
    "aria-invalid": problem ? true : undefined,
  };
}
