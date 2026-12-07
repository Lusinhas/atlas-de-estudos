import { useState } from "react";
import { Layout } from "~/features/notebook/layout";
import { type Choice, readCatalog } from "~/features/offline";
import { Icon, Toast } from "~/ui/elements";
import { Picker } from "./picker";
import { Saved } from "./saved";
import { type Downloads, useDownloads } from "./state";

export function Offline({ initial }: { initial: Choice[] | null }) {
  const [choices, setChoices] = useState(initial);
  const [retrying, setRetrying] = useState(false);
  const downloads = useDownloads(choices ?? []);

  async function retry() {
    setRetrying(true);

    const { items } = await readCatalog(() => fetch("/api/offline"));

    setChoices(items);
    downloads.setId(items?.[0]?.id ?? "");
    setRetrying(false);
  }

  const catalog = (
    <section className="nb-side nb-picker" aria-labelledby="nb-picker-title">
      <h2 id="nb-picker-title" className="nb-side-title">
        Baixar um conjunto
      </h2>
      <Catalog
        choices={choices}
        retrying={retrying}
        retry={retry}
        downloads={downloads}
      />
    </section>
  );

  return (
    <Layout path="/caderno/sem-rede" rail={catalog}>
      <Saved downloads={downloads} />
      <Toast {...downloads.task.notice} />
    </Layout>
  );
}

type Props = {
  choices: Choice[] | null;
  retrying: boolean;
  retry: () => void;
  downloads: Downloads;
};

function Catalog({ choices, retrying, retry, downloads }: Props) {
  if (choices === null) {
    return (
      <div className="nb-picker-state">
        <p role="status" className="notice warning">
          Não foi possível consultar o catálogo de conjuntos.
        </p>
        <button type="button" className="button" disabled={retrying} onClick={retry}>
          <Icon name="refresh" size={16} />
          {retrying ? "Consultando…" : "Tentar novamente"}
        </button>
      </div>
    );
  }

  if (!choices.length) {
    return (
      <p role="status" className="nb-picker-state">
        Nenhum conjunto está disponível para baixar.
      </p>
    );
  }

  return <Picker choices={choices} downloads={downloads} />;
}
