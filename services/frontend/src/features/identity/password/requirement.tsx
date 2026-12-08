import { Icon } from "~/ui/elements";

export const minimum = 15;
const maximumBytes = 512;
const encoding = new TextEncoder();
export const messages = {
  empty: "Use 15 caracteres ou mais.",
  short: "Use 15 caracteres ou mais.",
  long: "O limite é de 512 bytes.",
  met: "Comprimento adequado.",
};
const marks = { empty: "dot", short: "dot", long: "error", met: "success" };

export type Length = keyof typeof messages;

interface RequirementProps {
  id: string;
  state: Length;
  shown: boolean;
  spoken: string;
}

export function validate(field: HTMLInputElement) {
  const length = measure(field.value);
  const error = length === "short" || length === "long" ? messages[length] : "";
  field.setCustomValidity(error);

  return length;
}

export function measure(value: string): Length {
  if (!value) {
    return "empty";
  }

  if (value.length > maximumBytes || encoding.encode(value).length > maximumBytes) {
    return "long";
  }

  const trimmed = value.replace(/^\p{White_Space}+|\p{White_Space}+$/gu, "");

  return [...trimmed].length < minimum ? "short" : "met";
}

export function Requirement({ id, state, shown, spoken }: RequirementProps) {
  return (
    <>
      <div className="secret-reveal" data-shown={shown || undefined}>
        <div>
          <p className="hint secret-rule" data-state={state} id={id}>
            <Icon name={marks[state]} size={16} />
            <span>
              <strong>{messages[state]}</strong> Evite senhas comuns, sequências,
              repetições e dados da conta.
            </span>
          </p>
        </div>
      </div>
      <span className="visually-hidden" aria-live="polite" aria-atomic="true">
        {spoken}
      </span>
    </>
  );
}
