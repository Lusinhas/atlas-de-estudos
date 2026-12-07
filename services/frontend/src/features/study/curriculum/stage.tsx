import type { Lesson } from "~/features/reading/publication";
import { lessonLabel } from "~/features/study/course";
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
  const quantity = lessons.length.toLocaleString("pt-BR");
  const variant = lessonLabel(lessons, strategy);
  const name = number ? `Etapa ${number}. ${title}. ${quantity} ${variant}` : undefined;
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
          <small className="tag">
            <b>{quantity}</b> {variant}
          </small>
        </span>
        <span className="st-fold" aria-hidden="true">
          <AtlasIcon name="down" size={16} />
        </span>
      </summary>
      <div className="disclosure-content">
        <ol aria-label={train ? "Aulas da sequência" : list}>
          {lessons.map((lesson, index) => (
            <li key={lesson.id}>
              <Row lesson={lesson} course={course} index={index} strategy={strategy} />
            </li>
          ))}
        </ol>
        {train && (
          <footer>
            <a className="button small" href={`/treinos/${train}?etapa=${slug}`}>
              <AtlasIcon name="track" size={16} />
              Abrir treino da etapa
              <AtlasIcon name="arrow" size={15} />
            </a>
          </footer>
        )}
      </div>
    </details>
  );
}

interface RowProps {
  lesson: Lesson;
  course: string;
  index: number;
  strategy?: boolean;
}

function Row({ lesson, course, index, strategy }: RowProps) {
  return (
    <a className="st-row" href={lessonLink(lesson, course)}>
      <span className="st-index" aria-hidden="true">
        {index + 1}
      </span>
      <span className="st-line">
        <strong>{lesson.title}</strong>
        {lesson.readingMinutes > 0 && (
          <small className="st-time">
            <AtlasIcon name="clock" size={14} />
            {lesson.readingMinutes} min
          </small>
        )}
      </span>
      <span className="st-cue">
        <span>{strategy ? "Ler estratégia" : "Ler aula"}</span>
        <AtlasIcon name="arrow" size={15} />
      </span>
    </a>
  );
}
