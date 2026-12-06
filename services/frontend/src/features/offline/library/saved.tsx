import { readerUrl, removePacket } from "~/features/offline";
import { ButtonLink } from "~/ui/elements";
import { size, type useDownloads } from "./state";

type Props = Pick<ReturnType<typeof useDownloads>, "cached" | "saved" | "task">;

export function Saved({ cached, saved, task }: Props) {
  return (
    <section className="panel">
      <header className="nb-section">
        <h2>Neste aparelho</h2>
      </header>
      {saved.value === null && !saved.error && (
        <p role="status">Consultando os arquivos deste aparelho…</p>
      )}
      {saved.value?.length === 0 && <p>Você ainda não baixou um conjunto.</p>}
      {saved.value?.map((item) => {
        const date = new Date(item.savedAt);

        return (
          <article key={item.id}>
            <h3>{item.title}</h3>
            <p>
              {size(item.bytes)}
              {Number.isFinite(date.getTime()) && (
                <>
                  {" · Salvo em "}
                  <time dateTime={item.savedAt}>
                    {date.toLocaleDateString("pt-BR")}
                  </time>
                </>
              )}
            </p>
            <div className="actions">
              {cached.get(item.id) ? (
                <ButtonLink primary href={readerUrl(item.id)}>
                  Abrir sem rede
                </ButtonLink>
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
        );
      })}
    </section>
  );
}
