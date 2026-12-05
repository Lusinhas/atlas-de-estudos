import { kinds } from "~/features/study/course";
import { Trail } from "~/features/study/layout";
import type { Reading } from "~/features/study/reader/publication";
import { Icon } from "~/ui/elements";

export function ReaderHeader({ data, strategy }: { data: Reading; strategy: boolean }) {
  const { lesson, stage } = data;
  const course = lesson.course;
  const base = `/aulas/${course?.slug}`;

  return (
    <header className="st-readerhead">
      <Trail
        items={
          strategy
            ? [
                ["Treinos guiados", "/treinos"],
                ["Estratégias de prova", "/treinos/estrategias"],
              ]
            : [
                ["Biblioteca de aulas", "/aulas"],
                [course?.title ?? "Curso", base],
              ]
        }
      />
      <div className="st-modulelabel">
        <span className="st-book">
          <Icon name="lesson" size={16} />
        </span>
        {lesson.module?.title}
      </div>
      <h1>{lesson.title}</h1>
      {lesson.subtitle && <p>{lesson.subtitle}</p>}
      <div className="st-meta">
        {stage && (
          <a
            className="st-stagechip"
            href={`${base}?etapa=${stage.slug}#etapa-${stage.slug}`}
          >
            <Icon name="track" size={14} />  Etapa {stage.position + 1} · {stage.title}
          </a>
        )}
        <span>
          <Icon name="lesson" size={14} /> {" "}
          {strategy ? "Estratégia de prova" : kinds[lesson.kind ?? "base"]}
        </span>
        <span>◷  {lesson.readingMinutes} min de leitura</span>
        <a href={`/caderno/sem-rede?aula=${lesson.id}`}>
          <Icon name="download" size={15} />  Consultar estudo sem rede
        </a>
      </div>
    </header>
  );
}
