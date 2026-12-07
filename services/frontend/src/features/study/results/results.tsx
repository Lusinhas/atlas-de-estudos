import { amount, type Collection } from "~/features/study/course";
import { Section } from "~/features/study/layout";
import { Illustration } from "~/ui/elements";
import { Listing } from "./listing";
import { Pages } from "./pages";

export function Results({ url, data }: { url: URL; data: Collection }) {
  const pages = Math.ceil(data.total / data.pageSize);
  const position = pages > 1 ? `Página ${data.page} de ${pages}` : undefined;

  return (
    <Section title={amount(data.total, "aula", "aulas")} meta={position}>
      {data.items.length ? (
        <ul className="list st-results" aria-label="Aulas disponíveis">
          {data.items.map((lesson) => (
            <li key={lesson.id}>
              <Listing lesson={lesson} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="panel empty">
          <Illustration src="/art/sections/search.png" as="div" className="st-art" />
          <p role="status">Nenhuma aula encontrada. Experimente outro tema.</p>
          <a className="button" href="/aulas">
            Ver todas as aulas
          </a>
        </div>
      )}
      {pages > 1 && <Pages url={url} page={data.page} last={pages} />}
    </Section>
  );
}
