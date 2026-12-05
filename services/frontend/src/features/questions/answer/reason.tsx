import { useState } from "react";
import { saveReason } from "~/features/notebook/local";

const reasons = [
  ["conceito", "Conceito"],
  ["interpretacao", "Interpretação"],
  ["calculo", "Cálculo"],
  ["tempo", "Tempo"],
];
export function Reason({ id }: { id: string }) {
  const [reason, set] = useState("");
  const [message, show] = useState("");

  return (
    <fieldset className="pr-reason">
      <legend>Por que você errou?</legend>
      {reasons.map(([value, label]) => (
        <label key={value}>
          <input
            type="radio"
            name={`reason-${id}`}
            value={value}
            checked={reason === value}
            onChange={() => set(value)}
          />
          {label}
        </label>
      ))}
      <button
        className="pr-button"
        type="button"
        disabled={!reason}
        onClick={async () => {
          try {
            await saveReason(id, reason);
            show("Motivo salvo.");
          } catch {
            show("Não foi possível salvar o motivo.");
          }
        }}
      >
        Salvar motivo
      </button>
      <span role="status">{message}</span>
    </fieldset>
  );
}
