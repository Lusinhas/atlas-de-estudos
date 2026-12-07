import { Prose } from "~/ui/content/prose";
import { AtlasIcon } from "~/ui/elements";
import { pageLimit, type Result, starters } from "./model";

const areas: Record<string, string> = {
  Aulas: "study",
  "Estratégias de prova": "training",
  Questões: "questions",
  Redações: "writing",
};

export function Groups({ results, term }: { results: Result[]; term: string }) {
  const categories = [...new Set(results.map((item) => item.category))];

  return categories.map((category) => {
    const items = results.filter((item) => item.category === category);
    const more = category === "Questões" && items.length >= pageLimit;
    const unit = items.length === 1 ? "resultado" : "resultados";

    return (
      <section key={category} className="search-group" data-area={areas[category]}>
        <header className="section-head">
          <h2>{category}</h2>
          <p>
            {items.length} {unit}
          </p>
          {more && (
            <a
              className="button small"
              href={`/questoes?busca=${encodeURIComponent(term)}`}
            >
              Ver todas as questões
              <AtlasIcon name="arrow" size={14} />
            </a>
          )}
        </header>
        <ul className="list search-results">
          {items.map((item) => (
            <li key={item.href}>
              <Entry item={item} />
            </li>
          ))}
        </ul>
      </section>
    );
  });
}

function Entry({ item }: { item: Result }) {
  const question = item.category === "Questões";

  return (
    <a
      className="list-row search-result"
      data-question={question || undefined}
      href={item.href}
    >
      <span className={`cue ${item.icon}`}>
        <AtlasIcon name={item.icon} size={18} />
      </span>
      <span className="search-copy">
        <small>{item.caption ?? item.meta}</small>
        <h3>{question ? <Prose compact="result" text={item.title} /> : item.title}</h3>
      </span>
      <AtlasIcon name="arrow" size={16} />
    </a>
  );
}

export function Starters() {
  return (
    <section className="search-group search-starters" aria-labelledby="search-starters">
      <header className="section-head">
        <h2 id="search-starters">Comece por uma seção</h2>
        <p>Atalhos do acervo</p>
      </header>
      <ul className="list search-results">
        {starters.map((item) => (
          <li key={item.href} data-area={areas[item.category]}>
            <Entry item={{ ...item, caption: item.category }} />
          </li>
        ))}
      </ul>
    </section>
  );
}
