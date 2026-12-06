import { Fragment } from "react";
import type { Lesson } from "~/features/reading/publication";
import { type Collection, kinds } from "~/features/study/course";
import { Section } from "~/features/study/layout";
import { lessonLink, updated } from "~/features/study/routing";
import { pageWindow } from "~/ui/catalog/pagination";
import { DrawIcon } from "~/ui/elements/symbols";

export function Listing({ lesson, strategy }: { lesson: Lesson; strategy?: boolean }) {
  const details = [
    strategy ? "" : lesson.course?.title,
    kinds[lesson.kind ?? "base"],
    `${lesson.readingMinutes} min`,
  ].filter(Boolean);

  return (
    <a className="st-listing st-catalog-row st-box" href={lessonLink(lesson)}>
      <div>
        <small>
          {details.map((detail) => (
            <span key={detail}>{detail}</span>
          ))}
        </small>
        <h3>{lesson.title}</h3>
        {lesson.subtitle && <p>{lesson.subtitle}</p>}
      </div>
      <span className="st-btn">
        {strategy ? "Ler estratégia" : "Ler aula"}
        <DrawIcon stroke="M4 12h15 m-6-6 6 6-6 6" size={16} weight={1.65} />
      </span>
    </a>
  );
}

export function Results({ url, data }: { url: URL; data: Collection }) {
  const pages = Math.ceil(data.total / data.pageSize);

  return (
    <Section title={`${data.total} ${data.total === 1 ? "aula" : "aulas"}`}>
      {data.items.length ? (
        <ul className="st-catalog-list" aria-label="Aulas disponíveis">
          {data.items.map((lesson) => (
            <li key={lesson.id}>
              <Listing lesson={lesson} />
            </li>
          ))}
        </ul>
      ) : (
        <p role="status">Nenhuma aula encontrada. Experimente outro tema.</p>
      )}
      {pages > 1 && (
        <nav className="st-actions" aria-label="Paginação">
          {pageNumbers(data.page, pages).map((page, index, visible) => (
            <Fragment key={page}>
              {index > 0 && page > visible[index - 1] + 1 && (
                <span aria-hidden="true">…</span>
              )}
              <a
                className="st-btn"
                aria-current={page === data.page ? "page" : undefined}
                aria-label={`Página ${page} de ${pages}`}
                href={updated(url, "pagina", String(page))}
              >
                {page}
              </a>
            </Fragment>
          ))}
        </nav>
      )}
    </Section>
  );
}

function pageNumbers(page: number, last: number) {
  if (last <= 7) {
    return Array.from({ length: last }, (_, index) => index + 1);
  }

  return pageWindow(page, last);
}
