import type { Reading } from "~/features/reading/publication";
import { Facts } from "~/features/study/layout";
import { lessonLink } from "~/features/study/routing";
import { Icon } from "~/ui/elements";
import { Step } from "./steps";
import { UnitIntroduction, unitLink } from "./unit";

interface Props {
  data: Reading;
  strategy: boolean;
  quick: boolean;
}

export function Sequence({ data, strategy, quick }: Props) {
  const { lesson, previous, next, study } = data;
  const base = home(data, strategy);
  const title = strategy ? "Estratégias de prova" : lesson.course?.title || "Aulas";
  const unit = quick ? undefined : study.unit;
  const start = unitLink(unit?.lessons?.[0], lesson);
  const place = position(data, strategy);
  const context = place ? [title, place] : [title];

  return (
    <nav className="st-panel st-sequence" aria-label="Sequência de estudo">
      <header className="st-bar">
        <h2>Na sequência</h2>
        <Facts items={context} />
      </header>
      {unit &&
        (start && !start.current ? (
          <Step
            href={`${base}/${encodeURIComponent(start.slug)}`}
            label="Abertura da unidade"
            title={start.title}
            icon="lesson"
          />
        ) : (
          <UnitIntroduction unit={unit} lesson={lesson} base={base} />
        ))}
      {previous && (
        <Step
          href={lessonLink(previous)}
          label={strategy ? "Estratégia anterior" : "Aula anterior"}
          title={previous.title}
          icon="back"
        />
      )}
      {next && (
        <Step
          href={lessonLink(next)}
          label={strategy ? "Próxima estratégia" : "Próxima aula"}
          title={next.title}
        />
      )}
      <a className="st-row st-sequence-home" data-action href={base}>
        <span className="st-index" aria-hidden="true">
          <Icon name="book" size={16} />
        </span>
        <span className="st-text">
          <strong>
            {strategy ? "Ver estratégias de prova" : "Ver aulas do curso"}
          </strong>
        </span>
        <span className="st-cue">
          <Icon name="arrow" size={16} />
        </span>
      </a>
    </nav>
  );
}

function home({ lesson }: Reading, strategy: boolean) {
  const course = lesson.course?.slug ?? lesson.courseSlug;

  if (strategy) {
    return "/treinos/estrategias";
  }

  return course ? `/aulas/${encodeURIComponent(course)}` : "/aulas";
}

function position({ previous, stage, study }: Reading, strategy: boolean) {
  const total = study.courseTotal;
  const kind = strategy ? "Estratégia" : "Aula";

  if (!total) {
    return !strategy && !previous && !stage ? "Início da sequência" : undefined;
  }

  if (study.coursePosition) {
    return `${kind} ${study.coursePosition} de ${total}`;
  }

  return `${total} ${kind.toLowerCase()}${total === 1 ? "" : "s"}`;
}
