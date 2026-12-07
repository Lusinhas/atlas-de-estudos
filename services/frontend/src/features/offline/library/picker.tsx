import type { Choice } from "~/features/offline";
import { AtlasIcon } from "~/ui/elements";
import { type Downloads, size } from "./state";

const steps = ["Escolher a aula", "Conferir o tamanho", "Baixar no aparelho"];

export function Picker({
  choices,
  downloads,
}: {
  choices: Choice[];
  downloads: Downloads;
}) {
  const { id, setId, preview, setPreview, task, download, pending } = downloads;
  const current = pending === "Baixando…" ? 2 : preview ? 1 : 0;

  return (
    <div className="nb-picker-form">
      <ol className="nb-stepper">
        {steps.map((label, index) => (
          <li
            key={label}
            aria-current={index === current ? "step" : undefined}
            data-done={index < current || undefined}
          >
            <span aria-hidden="true">{index + 1}</span>
            <span className="nb-stepper-label">{label}</span>
          </li>
        ))}
      </ol>
      <label>
        <span className="label">Aula disponível</span>
        <select
          value={id}
          disabled={task.busy}
          onChange={(e) => {
            setId(e.target.value);
            setPreview(undefined);
          }}
        >
          {choices.map((item) => (
            <option key={item.id} value={item.id}>
              {item.title} · {item.readingMinutes} min
            </option>
          ))}
        </select>
      </label>
      {preview && <Receipt downloads={downloads} />}
      <div className="actions">
        <button
          type="button"
          className="button primary"
          disabled={!id || task.busy}
          aria-busy={!!pending}
          onClick={download}
        >
          <AtlasIcon name={preview ? "download" : "search"} size={16} />
          {pending || (preview ? "Confirmar download" : "Consultar tamanho")}
        </button>
        {preview && !task.busy && (
          <button
            type="button"
            className="button quiet"
            onClick={() => setPreview(undefined)}
          >
            Cancelar
          </button>
        )}
      </div>
    </div>
  );
}

function Receipt({ downloads: { preview, assets, bytes } }: { downloads: Downloads }) {
  const rows = [
    ["Aula", preview?.lesson.lesson.title],
    ["Questões", 5],
    ["Figuras", assets.length],
    ["Tamanho", size(bytes)],
  ] as const;

  return (
    <dl className="nb-receipt">
      {rows.map(([term, value]) => (
        <div key={term}>
          <dt>{term}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
