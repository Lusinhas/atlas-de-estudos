import type { Choice } from "~/features/offline";
import { labelled } from "~/ui/common";
import { Icon } from "~/ui/elements";
import { type Downloads, size } from "./state";

const steps = ["Escolher a aula", "Conferir o tamanho", "Baixar no aparelho"];

type Props = { choices: Choice[]; downloads: Downloads };

export function Picker({ choices, downloads }: Props) {
  const { id, setId, preview, task, download, saving } = downloads;
  const current = saving ? 2 : preview.packet ? 1 : 0;

  return (
    <div className="nb-picker-form">
      <ol className="nb-stepper">
        {steps.map((label, index) => (
          <li
            key={label}
            aria-current={index === current ? "step" : undefined}
            data-done={index < current || undefined}
          >
            <span aria-hidden="true">
              {index < current ? <Icon name="check" size={16} /> : index + 1}
            </span>
            {label}
          </li>
        ))}
      </ol>
      <label className="nb-field">
        <span className="label">Aula disponível</span>
        <select value={id} disabled={task.busy} onChange={(e) => setId(e.target.value)}>
          {choices.map((item) => (
            <option key={item.id} value={item.id}>
              {item.title} · {item.readingMinutes} min
            </option>
          ))}
        </select>
      </label>
      <Receipt downloads={downloads} />
      <div className="actions">
        <button
          type="button"
          className="button primary"
          disabled={!preview.packet || task.busy}
          aria-busy={saving || undefined}
          onClick={() => void download()}
        >
          <Icon name="download" size={16} />
          <span key={saving ? "saving" : "idle"} className="arrive">
            {saving ? "Baixando…" : "Baixar no aparelho"}
          </span>
        </button>
      </div>
    </div>
  );
}

function Receipt({ downloads: { preview } }: { downloads: Downloads }) {
  const ready = !!preview.packet;
  const rows = [
    ["Aula", preview.packet?.lesson.lesson.title],
    ["Questões", ready ? 5 : undefined],
    ["Figuras", ready ? preview.assets.length : undefined],
    ["Tamanho", ready ? size(preview.bytes) : undefined],
  ] as const;

  if (preview.error) {
    return (
      <p role="status" className="notice warning arrive">
        {preview.error}
      </p>
    );
  }

  return (
    <dl className="facts nb-receipt" aria-busy={!ready || undefined}>
      {rows.map(([term, value]) => (
        <div key={term}>
          <dt>{labelled(term)}</dt>
          <dd>
            {value === undefined ? (
              <span className="skeleton" aria-hidden="true" />
            ) : (
              <span className="arrive">{value}</span>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
