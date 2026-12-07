import { Box } from "~/features/notebook/layout";
import { Notice } from "~/features/notebook/shared";
import { type Item, readerUrl, removePacket } from "~/features/offline";
import { AtlasIcon } from "~/ui/elements";
import { type Downloads, size } from "./state";

export function Saved({ downloads }: { downloads: Downloads }) {
  const { saved } = downloads;
  const items = saved.value ?? [];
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
        <p className="nb-note">Você ainda não baixou um conjunto.</p>
      )}
      {items.length > 0 && (
        <ul className="nb-rows">
          {items.map((item) => (
            <Download key={item.id} item={item} downloads={downloads} />
          ))}
        </ul>
      )}
    </Box>
  );
}

function Download({ item, downloads }: { item: Item; downloads: Downloads }) {
  const { cached, saved, task } = downloads;
  const date = new Date(item.savedAt);
  const ready = cached.get(item.id);

  return (
    <li className="nb-download">
      <span className="nb-mark" aria-hidden="true">
        <AtlasIcon name="lesson" size={16} />
      </span>
      <div className="nb-download-copy">
        <h3>{item.title}</h3>
        <p className="nb-meta">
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
        <Open id={item.id} ready={ready} />
        <button
          type="button"
          className="button small quiet"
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

function Open({ id, ready }: { id: string; ready?: boolean }) {
  if (ready === undefined) {
    return (
      <span role="status" className="nb-meta">
        Preparando leitor…
      </span>
    );
  }

  return (
    <a className="nb-open" href={readerUrl(id)}>
      {ready ? "Abrir sem rede" : "Abrir aula neste navegador"}
      <AtlasIcon name="arrow" size={16} />
    </a>
  );
}
