import { useEffect, useState } from "react";
import { Box, Frame } from "~/features/notebook/layout";
import { type Choice, readCatalog } from "~/features/offline";
import { useSite } from "~/ui/brand";
import { ButtonLink, Icon, Toast } from "~/ui/elements";
import { Picker } from "./picker";
import { Saved } from "./saved";
import { type Downloads, useDownloads } from "./state";

type Props = { initial: Choice[] | null; lesson?: string | null; guest: boolean };

export function Offline({ initial, lesson, guest }: Props) {
  const [choices, setChoices] = useState(initial);
  const [retrying, setRetrying] = useState(false);
  const downloads = useDownloads(choices ?? [], lesson);

  async function retry() {
    setRetrying(true);

    const { items } = await readCatalog(() => fetch("/api/offline"));

    setChoices(items);
    downloads.setId(items?.[0]?.id ?? "");
    setRetrying(false);
  }

  return (
    <Frame path="/caderno/sem-rede" guest={guest}>
      <Support />
      <Box id="nb-picker-title" title="Baixar um conjunto" className="nb-picker">
        <Catalog
          choices={choices}
          retrying={retrying}
          retry={retry}
          downloads={downloads}
        />
      </Box>
      <Saved downloads={downloads} />
      <Toast {...downloads.task.notice} />
    </Frame>
  );
}

type CatalogProps = {
  choices: Choice[] | null;
  retrying: boolean;
  retry: () => void;
  downloads: Downloads;
};

function Catalog({ choices, retrying, retry, downloads }: CatalogProps) {
  if (choices === null) {
    return (
      <div className="nb-picker-state">
        <p role="status" className="notice warning">
          Não foi possível consultar o catálogo de conjuntos.
        </p>
        <button type="button" className="button" disabled={retrying} onClick={retry}>
          <Icon name="refresh" size={16} />
          <span key={retrying ? "retrying" : "idle"} className="arrive">
            {retrying ? "Consultando…" : "Tentar novamente"}
          </span>
        </button>
      </div>
    );
  }

  if (!choices.length) {
    return <Unavailable />;
  }

  return <Picker choices={choices} downloads={downloads} />;
}

function Support() {
  const { shortName } = useSite();
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    setSupported("serviceWorker" in navigator && "caches" in window);
  }, []);

  return supported ? null : (
    <p role="status" className="notice warning">
      {`Este navegador não guarda aulas para estudar sem rede. Abra o ${shortName} ` +
        "em um navegador atualizado para baixar um conjunto."}
    </p>
  );
}

function Unavailable() {
  return (
    <div className="empty" role="status">
      <span className="empty-tile" aria-hidden="true">
        <Icon name="download" size={20} />
      </span>
      <h3>Nenhuma aula está pronta para baixar</h3>
      <p>
        Uma aula entra nesta lista quando tem cinco questões revisadas com resolução.
      </p>
      <div className="empty-actions">
        <ButtonLink primary href="/aulas">
          <Icon name="lesson" size={16} />
          Explorar aulas
        </ButtonLink>
      </div>
    </div>
  );
}
