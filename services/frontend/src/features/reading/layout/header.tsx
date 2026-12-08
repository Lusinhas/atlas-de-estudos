import type { Reading } from "~/features/reading/publication";
import { Icon } from "~/ui/elements";

interface Props {
  data: Reading;
  questions: boolean;
}

export function ReaderHeader({ data, questions }: Props) {
  const { lesson } = data;
  const context = contextLabel(data);
  const items = facts(data, questions);

  return (
    <header className="st-heading">
      {context && (
        <p className="eyebrow signal st-context">
          <Icon name={context.icon} size={14} />
          <span>{context.title}</span>
        </p>
      )}
      <h1>{lesson.title}</h1>
      {lesson.subtitle && <p className="st-subtitle">{lesson.subtitle}</p>}
      {items.length > 0 && (
        <p className="meta st-heading-meta">
          {items.map((fact) => (
            <span key={fact}>{fact}</span>
          ))}
        </p>
      )}
    </header>
  );
}

function contextLabel({ lesson }: Reading) {
  const module = lesson.module?.title?.trim();
  const repeated = [lesson.title, lesson.course?.title].includes(module);
  const strategy = lesson.course?.slug === "estrategias-de-prova";

  if (!module || repeated) {
    return undefined;
  }

  return { title: module, icon: strategy ? "compass" : "book" };
}

function facts({ lesson, stage, study }: Reading, questions: boolean) {
  const strategy = lesson.course?.slug === "estrategias-de-prova";
  const items: string[] = [];

  if (stage) {
    items.push(`Etapa ${stage.position + 1}`, stage.title);
  } else if (strategy) {
    items.push("Estratégia de prova");
  }

  if (lesson.readingMinutes > 0) {
    items.push(`${lesson.readingMinutes} min de leitura`);
  }

  if (questions) {
    items.push("3 questões");
  }

  if (study.coursePosition && study.courseTotal) {
    const kind = strategy ? "Estratégia" : "Aula";

    items.push(`${kind} ${study.coursePosition} de ${study.courseTotal}`);
  }

  return items;
}
