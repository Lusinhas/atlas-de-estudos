import { type CSSProperties, useState } from "react";
import type { Attempt } from "~/features/notebook/local";
import { saveReason } from "~/features/notebook/local";
import { reasonKey, reasons, useTask } from "~/features/notebook/shared";
import { AtlasIcon, Toast } from "~/ui/elements";

export function Counts({ items }: { items: Attempt[] }) {
  const totals: Record<string, number> = {};

  for (const item of items) {
    const reason = reasonKey(item.reason ?? "");
    totals[reason] = (totals[reason] ?? 0) + 1;
  }

  return (
    <section className="nb-causes" aria-labelledby="nb-causes-title">
      <div className="section-head">
        <h2 id="nb-causes-title">Causas dos erros</h2>
      </div>
      <dl className="nb-stats">
        {Object.entries(reasons).map(([key, label]) => {
          const count = totals[key] ?? 0;
          const share = { "--value": `${(count / items.length) * 100}%` };

          return (
            <div key={key} data-active={count ? true : undefined}>
              <dt>{label}</dt>
              <dd>{count}</dd>
              <span className="progress" aria-hidden="true">
                <span style={share as CSSProperties} />
              </span>
            </div>
          );
        })}
      </dl>
    </section>
  );
}

type Props = { attempt: Attempt; page: ReturnType<typeof useTask> };

export function Classify({ attempt, page }: Props) {
  const [value, setValue] = useState(reasonKey(attempt.reason ?? ""));
  const task = useTask();
  const busy = task.busy || page.busy;

  return (
    <div className="nb-classify-body">
      <label>
        <span className="label">Por que você errou?</span>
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
          className="button small primary"
          disabled={!value || busy}
          onClick={() =>
            task.run(() => saveReason(attempt.questionId, value), "Motivo salvo.")
          }
        >
          <AtlasIcon name="save" size={16} />
          Salvar motivo
        </button>
        <button
          type="button"
          className="button small quiet"
          disabled={busy}
          onClick={() =>
            page.run(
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
