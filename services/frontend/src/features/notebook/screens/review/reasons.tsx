import { useState } from "react";
import type { Attempt } from "~/features/notebook/local";
import { saveReason } from "~/features/notebook/local";
import { Notice, useTask } from "~/features/notebook/screens/shared";

const choices = {
  conceito: "Conceito",
  interpretacao: "Interpretação",
  calculo: "Cálculo",
  tempo: "Tempo",
};
const aliases: Record<string, string> = {
  concept: "conceito",
  interpretation: "interpretacao",
  calculation: "calculo",
  time: "tempo",
};

function reason(value: string) {
  const key = value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
  return aliases[key] ?? key;
}

export function Counts({ items }: { items: Attempt[] }) {
  return (
    <>
      <h2>Causas dos erros</h2>
      <dl className="nb-counts">
        {Object.entries(choices).map(([key, label]) => (
          <div key={key}>
            <dt>{label}</dt>
            <dd>{items.filter((item) => reason(item.reason ?? "") === key).length}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

export function Classify({ attempt }: { attempt: Attempt }) {
  const [value, setValue] = useState(reason(attempt.reason ?? ""));
  const task = useTask();

  return (
    <div>
      <label>
        Por que você errou?
        <select value={value} onChange={(e) => setValue(e.target.value)}>
          <option value="">Escolha um motivo</option>
          {Object.entries(choices).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <div className="actions">
        <button
          type="button"
          className="button"
          disabled={!value || task.busy}
          onClick={() =>
            task.run(() => saveReason(attempt.questionId, value), "Motivo salvo.")
          }
        >
          Salvar motivo
        </button>
        <button
          type="button"
          className="button"
          disabled={task.busy}
          onClick={() =>
            task.run(
              () => saveReason(attempt.questionId, ""),
              "Classificação removida.",
            )
          }
        >
          Remover classificação
        </button>
      </div>
      <Notice text={task.message} />
    </div>
  );
}
