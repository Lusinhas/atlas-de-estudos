import { readerUrl, removePacket } from "~/features/notebook/offline";
import { Notice } from "~/features/notebook/screens/shared";
import { ButtonLink } from "~/ui/elements";
import { type Choice, size, useDownloads } from "./state";

export type { Choice };
export function Offline({ choices }: { choices: Choice[] }) {
  const {
    cached,
    id,
    setId,
    preview,
    setPreview,
    saved,
    task,
    consult,
    confirm,
    assets,
  } = useDownloads(choices);

  return (
    <>
      <div className="nb-columns nb-downloads">
        <section className="panel">
          <h2>Neste aparelho</h2>
          {saved.value.length === 0 && <p>Você ainda não baixou um conjunto.</p>}
          {saved.value.map((item) => (
            <article key={item.id}>
              <h3>{item.title}</h3>
              <p>{size(item.bytes)}</p>
              <div className="actions">
                {cached.get(item.id) ? (
                  <ButtonLink href={readerUrl(item.id)}>Abrir sem rede</ButtonLink>
                ) : cached.get(item.id) === false ? (
                  <a href={readerUrl(item.id)}>Abrir aula neste navegador</a>
                ) : (
                  <span role="status">Preparando leitor…</span>
                )}
                <button
                  type="button"
                  className="button"
                  disabled={task.busy}
                  onClick={() =>
                    task.run(async () => {
                      await removePacket(item.id);
                      await saved.refresh();
                    }, "Download removido.")
                  }
                >
                  Remover download
                </button>
              </div>
            </article>
          ))}
        </section>
        <section className="panel">
          <h2>Baixar um conjunto</h2>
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
            onClick={() =>
              task.run(preview ? confirm : consult, preview ? "Conjunto baixado." : "")
            }
          >
            {preview ? "Confirmar download" : "Consultar tamanho"}
          </button>
        </section>
      </div>
      <Notice text={task.message || saved.error} />
    </>
  );
}
