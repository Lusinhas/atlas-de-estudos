import { kinds, pageLimit, type Result } from "~/features/search/data";
import { Prose } from "~/ui/content/prose";
import { Icon } from "~/ui/elements";

export function Groups({ results, term }: { results: Result[]; term: string }) {
  const groups = kinds
    .map((kind) => ({
      kind,
      items: results.filter((item) => item.category === kind.category),
    }))
    .filter(({ items }) => items.length > 0);

  return (
    <div className="search-groups">
      {groups.map(({ kind, items }) => (
        <section
          key={kind.key}
          className="sheet search-group"
          data-area={kind.section}
          aria-labelledby={`busca-${kind.key}`}
        >
          <header className="sheet-head">
            <h2 id={`busca-${kind.key}`}>{kind.label}</h2>
            <p>
              {items.length} {items.length === 1 ? "resultado" : "resultados"}
            </p>
          </header>
          <ul className="search-results">
            {items.map((item) => (
              <li key={item.href}>
                <Entry item={item} grouped />
              </li>
            ))}
          </ul>
          {kind.key === "questoes" && items.length >= pageLimit && <More term={term} />}
        </section>
      ))}
    </div>
  );
}

interface EntryProps {
  item: Result;
  grouped?: boolean;
}

export function Entry({ item, grouped }: EntryProps) {
  const question = item.category === "Questões";
  const kind = grouped ? undefined : item.kind;

  return (
    <a className="search-result" data-invert="" href={item.href}>
      <span className="search-mark">
        <Icon name={item.icon} size={16} />
      </span>
      <div className="search-copy">
        <h3 className="search-title">
          {question ? <Prose compact="result" text={item.title} /> : item.title}
        </h3>
        <span className="meta search-context">
          {kind && <span>{kind}</span>}
          {item.context.map((fact) => (
            <span key={fact}>{fact}</span>
          ))}
        </span>
      </div>
      <Icon name="arrow" size={16} />
    </a>
  );
}

function More({ term }: { term: string }) {
  return (
    <a className="search-more" href={`/questoes?busca=${encodeURIComponent(term)}`}>
      Ver todas as questões no banco
      <Icon name="arrow" size={16} />
    </a>
  );
}
