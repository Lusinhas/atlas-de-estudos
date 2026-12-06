import { Prose } from "~/ui/content/prose";
import { AtlasIcon, ButtonLink } from "~/ui/elements";
import { pageLimit, type Result } from "./model";

export function Groups({ results, term }: { results: Result[]; term: string }) {
  const categories = [...new Set(results.map((item) => item.category))];

  return categories.map((category) => {
    const items = results.filter((item) => item.category === category);

    return (
      <section key={category} className="result-group">
        <header>
          <h2>{category}</h2>
          {category === "Questões" && items.length >= pageLimit && (
            <ButtonLink href={`/questoes?busca=${encodeURIComponent(term)}`}>
              Ver todas as questões
            </ButtonLink>
          )}
        </header>
        <div className="result-grid">
          {items.map((item) => (
            <ResultCard key={item.href} item={item} />
          ))}
        </div>
      </section>
    );
  });
}

function ResultCard({ item }: { item: Result }) {
  const question = item.category === "Questões";

  return (
    <a className="result" data-question={question || undefined} href={item.href}>
      <div>
        <small>{item.caption ?? item.meta}</small>
        <h3>{question ? <Prose compact="result" text={item.title} /> : item.title}</h3>
      </div>
      <AtlasIcon name="arrow" size={17} />
    </a>
  );
}
