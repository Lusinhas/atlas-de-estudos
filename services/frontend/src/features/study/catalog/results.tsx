import { type Collection, kinds } from "~/features/study/course";
import { Section } from "~/features/study/layout";
import type { Lesson } from "~/features/study/reader/publication";
import { lessonLink, updated } from "~/features/study/routing";

export function Listing({ lesson, strategy }: { lesson: Lesson; strategy?: boolean }) {
  return (
    <a className="st-listing st-box" href={lessonLink(lesson)}>
      <div>
        <small>
          {kinds[lesson.kind ?? "base"]} · {lesson.readingMinutes} min
        </small>
        <h3>{lesson.title}</h3>
        {lesson.subtitle && <p>{lesson.subtitle}</p>}
      </div>
      <span className="st-btn">Ler {strategy ? "estratégia" : "aula"} →</span>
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
          {Array.from({ length: pages }, (_, i) => i + 1).map((page) => (
            <a
              key={page}
              className="st-btn"
              aria-current={page === data.page ? "page" : undefined}
              href={updated(url, "pagina", String(page))}
            >
              {page}
            </a>
          ))}
        </nav>
      )}
    </Section>
  );
}
