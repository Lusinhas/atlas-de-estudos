import type { ReactNode } from "react";
import type { Reading } from "~/features/reading/publication";

interface Props {
  data: Reading;
  tools: ReactNode;
  steps: ReactNode;
}

type Fact = [term: string, value: string];

export function ReaderHeader({ data, tools, steps }: Props) {
  const { lesson } = data;
  const context = contextLabel(data);
  const items = facts(data);

  return (
    <header className="sheet st-headbox">
      {context && <p className="st-context">{context}</p>}
      {tools}
      <h1>{lesson.title}</h1>
      {lesson.subtitle && <p className="st-subtitle">{lesson.subtitle}</p>}
      {items.length > 0 && (
        <dl className="facts st-headbox-facts">
          {items.map(([term, value]) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {steps}
    </header>
  );
}

function contextLabel({ lesson }: Reading) {
  const module = lesson.module?.title?.trim();
  const repeated = [lesson.title, lesson.course?.title].includes(module);

  return module && !repeated ? module : undefined;
}

function facts({ lesson, stage, study }: Reading) {
  const items: Fact[] = [];
  const strategy = lesson.course?.slug === "estrategias-de-prova";

  if (stage) {
    items.push([`Etapa ${stage.position + 1}`, stage.title]);
  }

  if (lesson.readingMinutes > 0) {
    items.push(["Leitura", `${lesson.readingMinutes} min`]);
  }

  if (study.coursePosition && study.courseTotal) {
    const kind = strategy ? "Estratégia" : "Aula";

    items.push([kind, `${study.coursePosition} de ${study.courseTotal}`]);
  }

  return items;
}
