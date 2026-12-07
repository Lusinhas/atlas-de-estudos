import { type Item, readerUrl, removePacket } from "~/features/offline";
import { AtlasIcon, ButtonLink } from "~/ui/elements";
import { type Downloads, size } from "./state";

export function Saved({ downloads }: { downloads: Downloads }) {
  const { saved } = downloads;
  const items = saved.value ?? [];

  return (
    <section className="window nb-saved" aria-labelledby="nb-saved-title">
      <h2 id="nb-saved-title" className="window-title">
        <AtlasIcon name="devices" size={16} />
        Neste aparelho
        {items.length > 0 && <span className="nb-saved-count">{items.length}</span>}
      </h2>
      {saved.value === null && !saved.error && (
        <p role="status" className="window-body nb-saved-state">
          Consultando os arquivos deste aparelho…
        </p>
      )}
      {saved.value?.length === 0 && (
        <p className="window-body nb-saved-state">Você ainda não baixou um conjunto.</p>
      )}
      {items.length > 0 && (
        <ul className="nb-saved-list">
          {items.map((item) => (
            <Download key={item.id} item={item} downloads={downloads} />
          ))}
        </ul>
      )}
    </section>
  );
}

function Download({ item, downloads }: { item: Item; downloads: Downloads }) {
  const { cached, saved, task } = downloads;
  const date = new Date(item.savedAt);
  const ready = cached.get(item.id);

  return (
    <li className="list-row nb-download">
      <div className="nb-download-copy">
        <h3>{item.title}</h3>
        <p className="meta">
          <span>{size(item.bytes)}</span>
          {Number.isFinite(date.getTime()) && (
            <span>
              Salvo em{" "}
              <time dateTime={item.savedAt}>{date.toLocaleDateString("pt-BR")}</time>
            </span>
          )}
        </p>
      </div>
      <div className="actions">
        {ready ? (
          <ButtonLink primary href={readerUrl(item.id)}>
            <AtlasIcon name="lesson" size={16} />
            Abrir sem rede
          </ButtonLink>
        ) : ready === false ? (
          <a href={readerUrl(item.id)}>Abrir aula neste navegador</a>
        ) : (
          <span role="status" className="nb-preparing">
            Preparando leitor…
          </span>
        )}
        <button
          type="button"
          className="button quiet"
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
    </li>
  );
}
