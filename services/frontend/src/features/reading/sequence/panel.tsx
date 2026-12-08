import { Box } from "~/features/reading/boxes";
import type { Lesson, Reading } from "~/features/reading/publication";
import { lessonLink } from "~/features/study/routing";
import { Step } from "./steps";
import { UnitIntroduction, unitLink } from "./unit";

interface Props {
  data: Reading;
  strategy: boolean;
  quick: boolean;
}

export function Sequence({ data, strategy, quick }: Props) {
  const { lesson, previous, next } = data;
  const base = home(data, strategy);
  const course = strategy ? "Estratégias de prova" : lesson.course?.title || "Aulas";
  const label = <span className="sheet-label">{place(data, strategy) ?? course}</span>;

  return (
    <Box
      tag="nav"
      label="Sequência de estudo"
      title="Na sequência"
      className="st-sequence"
      aside={label}
      bare
    >
      {!quick && <Unit data={data} base={base} />}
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
          detail={summary(next)}
          icon="arrow"
        />
      )}
      <Step
        href={base}
        title={strategy ? "Todas as estratégias de prova" : "Todas as aulas do curso"}
        icon="list"
      />
    </Box>
  );
}

function Unit({ data, base }: { data: Reading; base: string }) {
  const { lesson, study } = data;
  const unit = study.unit;
  const start = unitLink(unit?.lessons?.[0], lesson);

  if (!unit) {
    return null;
  }

  if (start && !start.current) {
    return (
      <Step
        href={`${base}/${encodeURIComponent(start.slug)}`}
        label="Abertura da unidade"
        title={start.title}
        icon="lesson"
      />
    );
  }

  return <UnitIntroduction unit={unit} lesson={lesson} base={base} />;
}

function home({ lesson }: Reading, strategy: boolean) {
  const course = lesson.course?.slug ?? lesson.courseSlug;

  if (strategy) {
    return "/treinos/estrategias";
  }

  return course ? `/aulas/${encodeURIComponent(course)}` : "/aulas";
}

function place({ study }: Reading, strategy: boolean) {
  const { coursePosition, courseTotal } = study;

  if (!coursePosition || !courseTotal) {
    return undefined;
  }

  return `${strategy ? "Estratégia" : "Aula"} ${coursePosition} de ${courseTotal}`;
}

function summary(lesson: Lesson) {
  return lesson.subtitle?.trim() || lesson.excerpt?.trim() || undefined;
}
