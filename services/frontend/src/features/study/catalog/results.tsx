import { Fragment } from "react";
import type { Lesson } from "~/features/reading/publication";
import { type Collection, kinds } from "~/features/study/course";
import { Section } from "~/features/study/layout";
import { lessonLink, updated } from "~/features/study/routing";
import { pageWindow } from "~/ui/catalog/pagination";
import { Icon } from "~/ui/elements";

export function Listing({ lesson, strategy }: { lesson: Lesson; strategy?: boolean }) {
  return (
    <a className="st-listing st-box" href={lessonLink(lesson)}>
      <div>
        <small>
          <b>{kinds[lesson.kind ?? "base"]}</b>
          <span>·</span> {lesson.readingMinutes} min
        </small>
        <h3>{lesson.title}</h3>
        {lesson.subtitle && <p>{lesson.subtitle}</p>}
      </div>
      <span className="st-btn">
        Ler {strategy ? "estratégia" : "aula"} <Icon name="arrow" size={16} />
      </span>
    </a>
  );
}

export function Results({ url, data }: { url: URL; data: Collection }) {
  const pages = Math.ceil(data.total / data.pageSize);

  return (
    <Section title={`${data.total} aulas`}>
      {data.items.map((lesson) => (
        <Listing key={lesson.id} lesson={lesson} />
      ))}
      {!data.items.length && <p>Nenhuma aula nesta página.</p>}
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
