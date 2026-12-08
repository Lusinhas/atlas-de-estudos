import { kinds, starters } from "~/features/search/data";
import { useSite } from "~/ui/brand";
import { Icon } from "~/ui/elements";
import { Entry } from "./groups";

const tips = [
  "Use uma palavra do tema, como frações ou crase.",
  "Confira a grafia e experimente um sinônimo.",
  "Procure pelo nome da aula ou pela instituição da prova.",
];

export function Blank() {
  const { shortName } = useSite();

  return (
    <div className="search-groups">
      <section className="board search-start" aria-labelledby="busca-comecar">
        <div className="board-row search-prompt">
          <span className="search-prompt-mark" aria-hidden="true">
            <Icon name="search" size={24} />
          </span>
          <div>
            <h2 id="busca-comecar">Digite um tema na busca do topo</h2>
            <p>
              A busca reúne aulas, questões, propostas de redação e estratégias de prova
              em um só lugar. Use a tecla <kbd>/</kbd> para chegar a ela de qualquer
              página.
            </p>
          </div>
          <button type="button" className="button primary" data-search-focus="">
            <Icon name="search" size={16} />
            {`Buscar no ${shortName}`}
          </button>
        </div>
      </section>
      <Starters />
    </div>
  );
}

export function Missing() {
  return (
    <div className="search-groups">
      <section className="board search-tips" aria-labelledby="busca-dicas">
        <header className="board-head">
          <h2 id="busca-dicas">Como encontrar o que procura</h2>
        </header>
        <ul className="board-row">
          {tips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      </section>
      <Starters />
    </div>
  );
}

function Starters() {
  return (
    <section className="board" aria-labelledby="search-starters">
      <header className="board-head">
        <h2 id="search-starters">Comece por uma seção</h2>
        <p>Atalhos do acervo</p>
      </header>
      <ul className="search-results">
        {starters.map((item) => (
          <li key={item.href} data-area={area(item.category)}>
            <Entry item={item} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function area(category: string) {
  return kinds.find((kind) => kind.category === category)?.area;
}
