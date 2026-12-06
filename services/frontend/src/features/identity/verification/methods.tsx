import { KeyRound, Smartphone } from "lucide-react";
import type { Method } from "~/features/identity/factors/enrollment";

export const methodLabels = {
  passkey: {
    name: "Passkey",
    text: "Confirme com a chave de acesso do seu dispositivo.",
    action: "Usar passkey",
    icon: KeyRound,
  },
  totp: {
    name: "Aplicativo autenticador",
    text: "Use o código atual do aplicativo autenticador.",
    action: "Confirmar código",
    icon: Smartphone,
  },
};

export function MethodOptions({
  methods,
  selected,
  id,
  busy,
  select,
}: {
  methods: readonly Method[];
  selected?: Method;
  id: string;
  busy: boolean;
  select: (method: Method) => void;
}) {
  return methods.length > 1 ? (
    <fieldset className="verification-choices" disabled={busy}>
      <legend>Escolha como confirmar o acesso</legend>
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
  ) : (
    selected && (
      <div className="verification-option single">
        <MethodCopy method={selected} id={`${id}-${selected}`} />
      </div>
    )
  );
}

function MethodCopy({ method, id }: { method: Method; id: string }) {
  const { icon: Icon, name, text } = methodLabels[method];

  return (
    <>
      <span className="verification-icon">
        <Icon size={21} aria-hidden="true" />
      </span>
      <span className="verification-description">
        <strong id={`${id}-name`}>{name}</strong>
        <small id={`${id}-description`}>{text}</small>
      </span>
    </>
  );
}
