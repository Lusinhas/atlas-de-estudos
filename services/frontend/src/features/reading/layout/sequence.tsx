import type { Reading } from "~/features/reading/publication";
import { lessonLink } from "~/features/study/routing";
import { AtlasIcon, Icon } from "~/ui/elements";
import { UnitIntroduction, unitLink } from "./unit";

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
  const start = unitLink(unit?.lessons?.[0], lesson);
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
        (start && !start.current ? (
          <SequenceLink
            href={`${base}/${encodeURIComponent(start.slug)}`}
            label="Abertura da unidade"
            title={start.title}
          />
        ) : (
          <UnitIntroduction unit={unit} lesson={lesson} base={base} />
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
