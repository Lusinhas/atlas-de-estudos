import {
  type InputHTMLAttributes,
  type ReactNode,
  type RefObject,
  useId,
  useLayoutEffect,
} from "react";

import { Secret } from "~/features/identity/password";

import type { Failure } from "./submission";

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: ReactNode;
};

const editable =
  'input:not([type="hidden"], [type="checkbox"], [type="radio"], [type="file"]),' +
  " select, textarea";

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

export function Email() {
  return (
    <Field label="E-mail" name="email" type="email" autoComplete="username" required />
  );
}

export function Credentials({ creating = false }: { creating?: boolean }) {
  return (
    <>
      <Email />
      <Secret label="Senha" creating={creating} />
    </>
  );
}

export function useFieldError(
  form: RefObject<HTMLFormElement | null>,
  id: string,
  error: Failure | undefined,
) {
  useLayoutEffect(() => {
    const fields = error ? [...(form.current?.querySelectorAll(editable) ?? [])] : [];
    const target =
      fields.find((field) => field.getAttribute("aria-invalid") === "true") ??
      fields.find((field) => !field.matches(":disabled"));

    for (const field of fields) {
      describe(field, id, true);
    }

    if (target instanceof HTMLElement) {
      target.focus();
    }

    return () => {
      for (const field of fields) {
        describe(field, id, false);
      }
    };
  }, [form, id, error]);
}

function describe(field: Element, id: string, attached: boolean) {
  const others = (field.getAttribute("aria-describedby") ?? "")
    .split(/\s+/)
    .filter((token) => token && token !== id);
  const tokens = attached ? [...others, id] : others;

  if (tokens.length) {
    field.setAttribute("aria-describedby", tokens.join(" "));
  } else {
    field.removeAttribute("aria-describedby");
  }
}
