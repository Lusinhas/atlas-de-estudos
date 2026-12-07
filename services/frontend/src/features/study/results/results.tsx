import { amount, type Collection } from "~/features/study/course";
import { Blank, Panel } from "~/features/study/layout";
import { Illustration } from "~/ui/elements";
import { Listing } from "./listing";
import { Pages } from "./pages";

export function Results({ url, data }: { url: URL; data: Collection }) {
  const pages = Math.ceil(data.total / data.pageSize);
  const position = pages > 1 ? `Página ${data.page} de ${pages}` : undefined;
  const offset = (data.page - 1) * data.pageSize;

  return (
    <Panel title={amount(data.total, "aula", "aulas")} meta={position}>
      {data.items.length ? (
        <ol className="st-rows" aria-label="Aulas disponíveis">
          {data.items.map((lesson, index) => (
            <li key={lesson.id}>
              <Listing lesson={lesson} number={offset + index + 1} />
            </li>
          ))}
        </ol>
      ) : (
        <Blank
          art={<Illustration src="/art/sections/search.png" as="div" />}
          action={
            <a className="button" href="/aulas">
              Ver todas as aulas
            </a>
          }
        >
          Nenhuma aula encontrada. Experimente outro tema.
        </Blank>
      )}
      {pages > 1 && (
        <footer className="st-foot">
          <Pages url={url} page={data.page} last={pages} />
        </footer>
      )}
    </Panel>
  );
}
