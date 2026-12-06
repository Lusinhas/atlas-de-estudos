import { useState } from "react";
import type { Attempt } from "~/features/notebook/local";
import { saveReason } from "~/features/notebook/local";
import { reasonKey, reasons, useTask } from "~/features/notebook/shared";
import { Toast } from "~/ui/elements";

export function Counts({ items }: { items: Attempt[] }) {
  const totals: Record<string, number> = {};
  for (const item of items) {
    const reason = reasonKey(item.reason ?? "");
    totals[reason] = (totals[reason] ?? 0) + 1;
  }

  return (
    <>
      <div className="nb-section">
        <h2>Causas dos erros</h2>
      </div>
      <dl className="nb-reason-counts">
        {Object.entries(reasons).map(([key, label]) => (
          <div key={key} data-active={totals[key] ? true : undefined}>
            <dt>{label}</dt>
            <dd>{totals[key] ?? 0}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

export function Classify({ attempt }: { attempt: Attempt }) {
  const [value, setValue] = useState(reasonKey(attempt.reason ?? ""));
  const task = useTask();

  return (
    <div>
      <label>
        Por que você errou?
        <select value={value} onChange={(e) => setValue(e.target.value)}>
          <option value="">Escolha um motivo</option>
          {Object.entries(reasons).map(([key, label]) => (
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
      <Toast {...task.notice} />
    </div>
  );
}
