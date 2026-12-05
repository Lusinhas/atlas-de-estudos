import { Link } from "react-router";
import { Button, Page, Section } from "../../../ui/styles";
import { entries, identifier, text, useResource } from "../../study/data";
import { Status } from "../../study/ui";
import { readerLink } from "../data";
import { useShelf } from "./state";

const megabyte = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 });

export function OfflineShelf() {
  const catalog = useResource("/offline");
  const { saved, selection, busy, notice, inspect, confirm, remove } = useShelf();
  const items = entries(catalog.data?.items);

  return (
    <Page title="Estudar sem rede" back={{ href: "/caderno", label: "Meu caderno" }}>
      <Section title="Aulas baixadas">
        {saved?.length === 0 ? <p>Nenhuma aula baixada neste aparelho.</p> : null}
        {saved?.map(({ id, title }) => (
          <div className="study-adjacent" key={id}>
            <Link to={readerLink(id)}>{title}</Link>
            <Button disabled={busy} onClick={() => void remove(id)} variant="secondary">
              Remover material baixado
            </Button>
          </div>
        ))}
      </Section>
      <Section title="Aulas disponíveis para baixar">
        <Status
          source={catalog}
          empty={
            catalog.data && !items.length
              ? "Nenhuma aula está disponível para download."
              : undefined
          }
        />
        {items.map((item) => {
          const id = identifier(item.id);
          if (!id) {
            return null;
          }

          return (
            <div className="study-adjacent" key={id}>
              <span>{text(item.title)}</span>
              <Button disabled={busy} onClick={() => void inspect(id)}>
                Preparar download
              </Button>
            </div>
          );
        })}
        {selection ? (
          <div className="study-reader">
            <h3>{selection.title}</h3>
            <p>Aula e cinco questões com resolução.</p>
            <p>{estimate(selection.assets.map(({ bytes }) => bytes))}</p>
            <Button disabled={busy} onClick={() => void confirm()}>
              Baixar aula
            </Button>
          </div>
        ) : null}
        {busy ? <p role="status">Preparando material…</p> : null}
        {notice ? <p role="status">{notice}</p> : null}
      </Section>
    </Page>
  );
}

function estimate(files: number[]) {
  if (!files.length || files.some((bytes) => !bytes)) {
    return "O tamanho dos arquivos será conferido durante o download.";
  }

  const bytes = files.reduce((total, size) => total + size, 0);
  const label =
    bytes < 1_000_000
      ? `${megabyte.format(Math.max(1, Math.ceil(bytes / 1_000)))} kB`
      : `${megabyte.format(bytes / 1_000_000)} MB`;

  return `Arquivos de mídia: ${label}.`;
}
