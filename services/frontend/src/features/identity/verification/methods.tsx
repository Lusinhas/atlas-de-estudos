import type { Factor } from "~/features/identity/session";
import { Icon } from "~/ui/elements";

interface OptionsProps {
  methods: readonly Factor[];
  selected?: Factor;
  id: string;
  busy: boolean;
  select: (method: Factor) => void;
}

export const methodLabels = {
  passkey: {
    name: "Passkey",
    text: "Confirme com a chave de acesso do seu dispositivo.",
    action: "Usar passkey",
    icon: "key",
  },
  totp: {
    name: "Aplicativo autenticador",
    text: "Use o código atual do aplicativo autenticador.",
    action: "Confirmar código",
    icon: "phone",
  },
};

export function MethodOptions({ methods, selected, id, busy, select }: OptionsProps) {
  if (methods.length < 2) {
    return selected ? (
      <div className="verification-option single">
        <MethodCopy method={selected} id={`${id}-${selected}`} />
      </div>
    ) : null;
  }

  return (
    <fieldset className="verification-choices" disabled={busy}>
      <legend className="label">Escolha como confirmar o acesso</legend>
      {methods.map((value) => (
        <label className="verification-option" key={value}>
          <MethodCopy method={value} id={`${id}-${value}`} />
          <input
            type="radio"
            name={`${id}-method`}
            value={value}
            aria-labelledby={`${id}-${value}-name`}
            aria-describedby={`${id}-${value}-description`}
            checked={value === selected}
            onChange={() => select(value)}
          />
        </label>
      ))}
    </fieldset>
  );
}

function MethodCopy({ method, id }: { method: Factor; id: string }) {
  const { icon, name, text } = methodLabels[method];

  return (
    <>
      <span className="identity-glyph">
        <Icon name={icon} size={18} />
      </span>
      <span className="verification-description">
        <strong id={`${id}-name`}>{name}</strong>
        <small id={`${id}-description`}>{text}</small>
      </span>
    </>
  );
}
