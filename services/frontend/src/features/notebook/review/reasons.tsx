import { type CSSProperties, useState } from "react";
import type { Attempt } from "~/features/notebook/local";
import { saveReason } from "~/features/notebook/local";
import { reasonKey, reasons, useTask } from "~/features/notebook/shared";
import { Icon, Toast } from "~/ui/elements";

type Filter = { items: Attempt[]; cause: string; choose: (cause: string) => void };

export function Causes({ items, cause, choose }: Filter) {
  const totals: Record<string, number> = {};

  for (const item of items) {
    const reason = reasonKey(item.reason ?? "");
    totals[reason] = (totals[reason] ?? 0) + 1;
  }

  const options = Object.entries(reasons).filter(([key]) => totals[key]);

  return (
    <fieldset className="nb-causes">
      <legend className="visually-hidden">Causas dos erros</legend>
      <Cause label="Todas" count={items.length} on={!cause} pick={() => choose("")} />
      {options.map(([key, label]) => (
        <Cause
          key={key}
          label={label}
          count={totals[key]}
          share={totals[key] / items.length}
          on={cause === key}
          pick={() => choose(cause === key ? "" : key)}
        />
      ))}
    </fieldset>
  );
}

type CauseProps = {
  label: string;
  count: number;
  share?: number;
  on: boolean;
  pick: () => void;
};

function Cause({ label, count, share, on, pick }: CauseProps) {
  const bar = { "--value": `${(share ?? 0) * 100}%` } as CSSProperties;

  return (
    <button type="button" className="nb-cause" aria-pressed={on} onClick={pick}>
      <span className="nb-cause-label">{label}</span>
      <span className="nb-cause-count">{count}</span>
      {share !== undefined && (
        <span className="progress" aria-hidden="true">
          <span style={bar} />
        </span>
      )}
    </button>
  );
}

type Props = { attempt: Attempt; page: ReturnType<typeof useTask> };

export function Classify({ attempt, page }: Props) {
  const [value, setValue] = useState(reasonKey(attempt.reason ?? ""));
  const task = useTask();
  const busy = task.busy || page.busy;

  return (
    <div className="nb-classify-body">
      <label className="nb-field">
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
      <button
        type="button"
        className="button small primary"
        disabled={!value || busy}
        onClick={() =>
          task.run(() => saveReason(attempt.questionId, value), "Motivo salvo.")
        }
      >
        <Icon name="save" size={16} />
        Salvar motivo
      </button>
      <button
        type="button"
        className="button small quiet"
        disabled={busy}
        onClick={() =>
          page.run(() => saveReason(attempt.questionId, ""), "Classificação removida.")
        }
      >
        Remover classificação
      </button>
      <Toast {...task.notice} />
    </div>
  );
}
