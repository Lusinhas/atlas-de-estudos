import type { Reading } from "~/features/reading/publication";
import { lessonLink } from "~/features/study/routing";
import { RichText } from "~/ui/content";
import { AtlasIcon, Icon } from "~/ui/elements";

export function Sequence({
  data,
  strategy,
  quick,
}: {
  data: Reading;
  strategy: boolean;
  quick: boolean;
}) {
  const { lesson, previous, next, study } = data;
  const course = lesson.course?.slug ?? lesson.courseSlug;
  const base = strategy
    ? "/treinos/estrategias"
    : course
      ? `/aulas/${encodeURIComponent(course)}`
      : "/aulas";
  const title = strategy ? "Estratégias de prova" : lesson.course?.title || "Aulas";
  const unit = quick ? undefined : study.unit;
  const start = unit?.lessons?.[0];
  const total = study.courseTotal;
  const position = study.coursePosition;
  const kind = strategy ? "Estratégia" : "Aula";
  let context = !strategy && !previous ? "Início da sequência" : undefined;
  if (total) {
    context = position
      ? `${kind} ${position} de ${total}`
      : `${total} ${kind.toLowerCase()}${total === 1 ? "" : "s"}`;
  }

  return (
    <nav className="st-sequence st-box" aria-label="Sequência de estudo">
      <a className="st-sequence-home" href={base}>
        <span className="st-sequence-icon">
          <AtlasIcon name={strategy ? "track" : "lesson"} size={20} />
        </span>
        <span className="st-sequence-copy">
          <strong>{title}</strong>
          {context && <small>{context}</small>}
        </span>
        <Icon name="arrow" size={17} />
      </a>
      {unit &&
        start &&
        (start.slug !== lesson.urlSlug ? (
          <SequenceLink
            href={`${base}/${encodeURIComponent(start.slug)}`}
            label="Abertura da unidade"
            title={start.title}
          />
        ) : (
          <details>
            <summary className="st-sequence-row">
              <span className="st-sequence-copy">
                <small>Introdução à unidade</small>
                <strong>{unit.title}</strong>
              </span>
              <Icon name="down" size={17} />
            </summary>
            <div className="st-sequence-unit">
              {unit.opening?.map((text) => (
                <RichText key={text} value={text} />
              ))}
              {unit.lessons.map((item) => (
                <a
                  key={item.slug}
                  href={`${base}/${encodeURIComponent(item.slug)}`}
                  aria-current={item.slug === lesson.urlSlug ? "page" : undefined}
                >
                  {item.title}
                </a>
              ))}
            </div>
          </details>
        ))}
      {previous && (
        <SequenceLink
          href={lessonLink(previous)}
          label={strategy ? "Estratégia anterior" : "Aula anterior"}
          title={previous.title}
          previous
        />
      )}
      {next && (
        <SequenceLink
          href={lessonLink(next)}
          label={strategy ? "Próxima estratégia" : "Próxima aula"}
          title={next.title}
        />
      )}
    </nav>
  );
}

function SequenceLink({
  href,
  label,
  title,
  previous,
}: {
  href: string;
  label: string;
  title: string;
  previous?: boolean;
}) {
  return (
    <a className="st-sequence-row" href={href}>
      <span className="st-sequence-copy">
        <small>{label}</small>
        <strong>{title}</strong>
      </span>
      <Icon name={previous ? "back" : "arrow"} size={16} />
    </a>
  );
}
