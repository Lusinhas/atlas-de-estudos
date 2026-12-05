import { Clock } from "lucide-react";
import type { Lesson } from "~/features/reading/publication";
import { Link } from "~/features/study/layout";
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
  const base = lessons.length > 0 && lessons.every((l) => l.kind === "base");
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
      <ol aria-label={train ? "Aulas da sequência" : "Aulas da unidade"}>
        {lessons.map((lesson, i) => (
          <li key={lesson.id}>
            <a href={lessonLink(lesson, course)}>
              <b className="st-number" aria-hidden="true">
                {i + 1}
              </b>
              <strong>{lesson.title}</strong>
              <small className="st-time">
                <Clock size={14} strokeWidth={1.5} aria-hidden="true" />
                {lesson.readingMinutes} min
              </small>
              <span className="st-open">
                <span>Ler aula</span>
                <Icon name="arrow" size={15} />
              </span>
            </a>
          </li>
        ))}
      </ol>
      {train && (
        <footer>
          <Link href={`/treinos/${train}?etapa=${slug}`}>
            <Icon name="track" size={17} />
            Abrir treino da etapa
            <Icon name="arrow" size={15} />
          </Link>
        </footer>
      )}
    </details>
  );
}
