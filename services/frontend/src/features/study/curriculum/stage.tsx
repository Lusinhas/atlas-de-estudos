import type { Lesson } from "~/features/reading/publication";
import { lessonLabel } from "~/features/study/course";
import { Facts, Line } from "~/features/study/layout";
import { lessonLink } from "~/features/study/routing";
import { AtlasIcon, usePress } from "~/ui/elements";

interface Props {
  title: string;
  lessons: Lesson[];
  slug: string;
  course: string;
  open?: boolean;
  number?: number;
  train?: string;
  strategy?: boolean;
}

export function Directory(props: Props) {
  const { title, lessons, slug, course, number, train, strategy } = props;
  const summary = usePress<HTMLElement>(true);
  const count = lessons.length.toLocaleString("pt-BR");
  const quantity = `${count} ${lessonLabel(lessons, strategy)}`;
  const name = number ? `Etapa ${number}. ${title}. ${quantity}` : undefined;
  const list = strategy ? "Estratégias disponíveis" : "Aulas da unidade";

  return (
    <details
      className="st-directory disclosure"
      open={props.open}
      id={`etapa-${slug}`}
      data-unit={number === undefined || undefined}
    >
      <summary ref={summary} aria-label={name}>
        <span className="st-marker" aria-hidden="true">
          {number ? String(number).padStart(2, "0") : <AtlasIcon name="lesson" />}
        </span>
        <span className="st-line">
          <strong>{title}</strong>
          <Facts items={[quantity]} />
        </span>
        <span className="st-fold" aria-hidden="true">
          <AtlasIcon name="down" size={16} />
        </span>
      </summary>
      <div className="disclosure-content">
        <ol className="st-rows" aria-label={train ? "Aulas da sequência" : list}>
          {lessons.map((lesson, index) => (
            <li key={lesson.id}>
              <Line
                href={lessonLink(lesson, course)}
                marker={index + 1}
                title={lesson.title}
                facts={
                  lesson.readingMinutes > 0 ? [`${lesson.readingMinutes} min`] : []
                }
                cue={strategy ? "Ler estratégia" : "Ler aula"}
              />
            </li>
          ))}
        </ol>
        {train && (
          <Line
            action
            href={`/treinos/${train}?etapa=${slug}`}
            marker={<AtlasIcon name="track" size={16} />}
            title="Abrir treino da etapa"
          />
        )}
      </div>
    </details>
  );
}
