import { Link } from "~/features/study/layout";
import type { Lesson } from "~/features/study/reader/publication";
import { lessonLink } from "~/features/study/routing";
import { Icon } from "~/ui/elements";

interface Props {
  title: string;
  lessons: Lesson[];
  slug: string;
  course: string;
  open?: boolean;
  train?: string;
}

export function Directory({ title, lessons, slug, course, open, train }: Props) {
  const base = lessons.every((l) => l.kind === "base");
  return (
    <details
      className="st-directory"
      open={open}
      id={`etapa-${slug}`}
      name={train ? "course-stages" : "course-units"}
    >
      <summary>
        <span className="st-book" aria-hidden="true">
          <Icon name="lesson" size={18} />
        </span>
        <strong>{title}</strong>
        <small>
          <b>{lessons.length}</b> {lessons.length === 1 ? "aula" : "aulas"}
          {base ? " base" : ""}
        </small>
        <span className="st-fold">
          <Icon name="down" size={16} />
        </span>
      </summary>
      <ol>
        {lessons.map((lesson, i) => (
          <li key={lesson.id}>
            <a href={lessonLink(lesson, course)}>
              <b className="st-number">{i + 1}</b>
              <strong>{lesson.title}</strong>
              <small className="st-time">{lesson.readingMinutes} min</small>
              <span className="st-open">Ler aula →</span>
            </a>
          </li>
        ))}
      </ol>
      {train && (
        <footer>
          <Link href={`/treinos/${train}?etapa=${slug}`}>
            <Icon name="track" size={15} />  Abrir treino da etapa  →
          </Link>
        </footer>
      )}
    </details>
  );
}
