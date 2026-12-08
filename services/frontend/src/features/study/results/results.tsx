import type { Lesson } from "~/features/reading/publication";
import { amount, type Collection, type Course } from "~/features/study/course";
import { Blank, Panel } from "~/features/study/layout";
import { heading } from "./heading";
import { Listing } from "./listing";
import { Pages } from "./pages";

export function Results({ url, data }: { url: URL; data: Collection }) {
  const pages = Math.ceil(data.total / data.pageSize);
  const offset = (data.page - 1) * data.pageSize;
  const position = pages > 1 ? [`Página ${data.page} de ${pages}`] : [];
  const sources = courses(data);

  return (
    <Panel
      title={heading(url, data)}
      meta={[amount(data.total, "aula", "aulas"), ...position]}
      results
    >
      <ul className="pr-list st-rows" aria-label="Aulas encontradas">
        {data.items.map((lesson, index) => (
          <li key={lesson.id} data-result-key={lesson.id}>
            <Listing
              lesson={lesson}
              number={offset + index + 1}
              course={sources?.get(source(lesson))}
            />
          </li>
        ))}
      </ul>
      {!data.items.length && <Empty />}
      {pages > 1 && (
        <footer className="st-foot">
          <Pages url={url} page={data.page} last={pages} />
        </footer>
      )}
    </Panel>
  );
}

function Empty() {
  const action = (
    <a className="button" href="/aulas">
      Limpar filtros
    </a>
  );

  return (
    <Blank action={action}>
      Nenhuma aula encontrada com esses filtros. Tente outro termo ou remova um filtro.
    </Blank>
  );
}

function courses({ items, facets }: Collection) {
  const slugs = new Set(items.map(source));

  if (slugs.size < 2) {
    return undefined;
  }

  return new Map<string, Course>(facets.courses.map((course) => [course.slug, course]));
}

function source(lesson: Lesson) {
  return lesson.course?.slug ?? lesson.courseSlug ?? "";
}
