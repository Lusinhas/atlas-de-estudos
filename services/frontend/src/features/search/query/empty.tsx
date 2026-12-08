import { starters } from "~/features/search/data";
import { useSite } from "~/ui/brand";
import { Icon } from "~/ui/elements";
import { EmptyState } from "~/ui/page";
import { Entry } from "./groups";

const tips =
  "Use uma palavra do tema, como frações ou crase, confira a grafia ou procure pelo " +
  "nome da aula ou pela instituição da prova.";

export function Blank() {
  const { shortName } = useSite();
  const action = (
    <button type="button" className="button primary" data-search-focus="">
      <Icon name="search" size={16} />
      {`Buscar no ${shortName}`}
    </button>
  );

  return (
    <div className="search-groups">
      <section className="sheet search-start" aria-labelledby="busca-comecar">
        <EmptyState
          id="busca-comecar"
          icon="search"
          heading="h2"
          title="Digite um tema na busca do topo"
          actions={action}
        >
          A busca reúne aulas, questões, propostas de redação e estratégias de prova em
          um só lugar. Use a tecla <kbd>/</kbd> para chegar a ela de qualquer página.
        </EmptyState>
      </section>
      <Starters />
    </div>
  );
}

export function Missing() {
  return (
    <div className="search-groups">
      <section className="sheet search-tips" aria-labelledby="busca-dicas">
        <EmptyState
          id="busca-dicas"
          icon="search"
          heading="h2"
          title="Como encontrar o que procura"
        >
          {tips}
        </EmptyState>
      </section>
      <Starters />
    </div>
  );
}

function Starters() {
  return (
    <section className="sheet" aria-labelledby="search-starters">
      <header className="sheet-head">
        <h2 id="search-starters">Comece por uma seção</h2>
      </header>
      <ul className="search-results">
        {starters.map((item) => (
          <li key={item.href}>
            <Entry item={item} />
          </li>
        ))}
      </ul>
    </section>
  );
}
