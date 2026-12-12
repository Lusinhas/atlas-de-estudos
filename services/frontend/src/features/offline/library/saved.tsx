import { Box } from "~/features/notebook/layout";
import { Notice } from "~/features/notebook/shared";
import { type Item, readerUrl, removePacket } from "~/features/offline";
import { Icon } from "~/ui/elements";
import { useLeaving } from "~/ui/interaction";
import { EmptyState } from "~/ui/page";
import { type Downloads, size } from "./state";

export function Saved({ downloads }: { downloads: Downloads }) {
  const { saved } = downloads;
  const items = saved.value ?? [];
  const rows = useLeaving<Item, HTMLUListElement>(items, (item) => item.id);
  const count = items.length === 1 ? "1 conjunto" : `${items.length} conjuntos`;

  return (
    <Box
      id="nb-saved-title"
      title="Neste aparelho"
      meta={items.length > 0 && <p>{count}</p>}
      className="nb-saved"
    >
      <Notice text={saved.error} />
      {saved.value === null && !saved.error && (
        <p role="status" className="nb-note">
          Consultando os arquivos deste aparelho…
        </p>
      )}
      {saved.value?.length === 0 && (
        <EmptyState icon="devices" title="Nenhum conjunto neste aparelho">
          Os conjuntos que você baixar aparecem aqui e abrem mesmo sem conexão.
        </EmptyState>
      )}
      {rows.entries.length > 0 && (
        <ul className="nb-rows" ref={rows.list}>
          {rows.entries.map(({ key, item }) => (
            <Download key={key} item={item} downloads={downloads} />
          ))}
        </ul>
      )}
    </Box>
  );
}

function Download({ item, downloads }: { item: Item; downloads: Downloads }) {
  const { cached, saved, task } = downloads;
  const date = new Date(item.savedAt);

  return (
    <li className="nb-download">
      <span className="nb-mark" aria-hidden="true">
        <Icon name="lesson" size={16} />
      </span>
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
      <div className="nb-download-actions">
        <Open id={item.id} ready={cached.get(item.id)} />
        <button
          type="button"
          className="button small quiet nb-remove"
          disabled={task.busy}
          onClick={() =>
            task.run(async () => {
              await removePacket(item.id);
              await saved.refresh();
            }, "Download removido.")
          }
        >
          <Icon name="trash" size={16} />
          Remover<span className="visually-hidden"> download</span>
        </button>
      </div>
    </li>
  );
}

function Open({ id, ready }: { id: string; ready?: boolean }) {
  if (ready === undefined) {
    return (
      <span role="status" className="meta arrive">
        Preparando leitor…
      </span>
    );
  }

  return (
    <a className="button small primary" href={readerUrl(id)}>
      {ready ? "Abrir sem rede" : "Abrir aula neste navegador"}
      <Icon name="arrow" size={16} />
    </a>
  );
}
