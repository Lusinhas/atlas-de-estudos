import type { Reading } from "~/features/reading/publication";
import { kinds } from "~/features/study/course";
import { Trail } from "~/features/study/layout";
import { AtlasIcon } from "~/ui/elements";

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
          <AtlasIcon name="lesson" size={16} />
        </span>
        {lesson.module?.title}
      </div>
      <h1>{lesson.title}</h1>
      {lesson.subtitle && <p>{lesson.subtitle}</p>}
      <div className="st-meta">
        <div className="st-context">
          {stage && (
            <a
              className="st-stagechip"
              href={`${base}?etapa=${stage.slug}#etapa-${stage.slug}`}
            >
              <AtlasIcon name="track" size={16} />
              <span>
                Etapa {stage.position + 1} · {stage.title}
              </span>
            </a>
          )}
          <div className="st-facts">
            <span>
              <AtlasIcon name="lesson" size={15} />
              {strategy ? "Estratégia de prova" : kinds[lesson.kind ?? "base"]}
            </span>
            <span>
              <AtlasIcon name="clock" size={15} />
              {lesson.readingMinutes} min de leitura
            </span>
          </div>
        </div>
        <a href={`/caderno/sem-rede?aula=${lesson.id}`}>
          <AtlasIcon name="download" size={16} /> Consultar estudo sem rede
        </a>
      </div>
    </header>
  );
}
