import { useState } from "react";
import { Notice } from "~/features/notebook/shared";
import { Toast } from "~/ui/elements";
import { type Choice, readCatalog } from "./catalog";
import { Saved } from "./saved";
import { size, useDownloads } from "./state";

export function Offline({ initial }: { initial: Choice[] | null }) {
  const [choices, setChoices] = useState(initial);
  const [retrying, setRetrying] = useState(false);
  const {
    cached,
    id,
    setId,
    preview,
    setPreview,
    saved,
    task,
    download,
    pending,
    assets,
  } = useDownloads(choices ?? []);

  async function retry() {
    setRetrying(true);

    const { items } = await readCatalog(() => fetch("/api/offline"));

    setChoices(items);
    setId(items?.[0]?.id ?? "");
    setRetrying(false);
  }

  return (
    <>
      <div className="nb-columns nb-downloads">
        <Saved cached={cached} saved={saved} task={task} />
        <section className="panel">
          <header className="nb-section">
            <h2>Baixar um conjunto</h2>
          </header>
          {choices === null ? (
            <>
              <p role="status">Não foi possível consultar o catálogo de conjuntos.</p>
              <button
                type="button"
                className="button"
                disabled={retrying}
                onClick={retry}
              >
                {retrying ? "Consultando…" : "Tentar novamente"}
              </button>
            </>
          ) : choices.length === 0 ? (
            <p role="status">Nenhum conjunto está disponível para baixar.</p>
          ) : (
            <>
              <label>
                Aula disponível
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
              {preview && (
                <p>
                  {preview.lesson.lesson.title} · 5 questões · {assets.length} figuras ·{" "}
                  {size(
                    assets.reduce((total, item) => total + (item.bytes || 0), 0) +
                      new Blob([JSON.stringify(preview)]).size,
                  )}
                </p>
              )}
              <button
                type="button"
                className="button primary"
                disabled={!id || task.busy}
                aria-busy={!!pending}
                onClick={download}
              >
                {pending || (preview ? "Confirmar download" : "Consultar tamanho")}
              </button>
            </>
          )}
        </section>
      </div>
      <Notice text={saved.error} />
      <Toast {...task.notice} />
    </>
  );
}
