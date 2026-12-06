import type { Lesson } from "~/features/reading/publication";
import { Link } from "~/features/study/layout";
import { lessonLink } from "~/features/study/routing";
import { usePress } from "~/ui/elements";
import { DrawIcon } from "~/ui/elements/symbols";

interface Props {
  title: string;
  lessons: Lesson[];
  slug: string;
  course: string;
  open?: boolean;
  number?: number;
  train?: string;
}

export function Directory({
  title,
  lessons,
  slug,
  course,
  open,
  train,
  number,
}: Props) {
  const summary = usePress<HTMLElement>(true);
  const base = lessons.length > 0 && lessons.every((lesson) => lesson.kind === "base");
  const label = lessons.length === 1 ? "aula" : "aulas";
  const variant = base ? `${label} base` : label;
  const quantity = lessons.length.toLocaleString("pt-BR");
  const name = number ? `Etapa ${number}. ${title}. ${quantity} ${variant}` : undefined;

  return (
    <details
      className="st-directory disclosure"
      open={open}
      id={`etapa-${slug}`}
      data-unit={number === undefined || undefined}
    >
      <summary ref={summary} aria-label={name} className="press-feedback">
        <span className="st-book" aria-hidden="true">
          <DrawIcon
            stroke="M3 5.5c3-1.4 6.3-.9 9 1.2 2.7-2.1 6-2.6 9-1.2v13c-3-1.4-6.3-.9-9 1.2-2.7-2.1-6-2.6-9-1.2Z M12 7v12"
            size={18}
            weight={1.65}
          />
        </span>
        <strong>{title}</strong>
        <small>
          <b>{quantity}</b> {variant}
        </small>
        <span className="st-fold">
          <DrawIcon stroke="m6 9 6 6 6-6" size={16} weight={1.65} />
        </span>
      </summary>
      <div className="disclosure-content">
        <ol aria-label={train ? "Aulas da sequência" : "Aulas da unidade"}>
          {lessons.map((lesson, i) => (
            <li key={lesson.id}>
              <a href={lessonLink(lesson, course)}>
                <b className="st-number" aria-hidden="true">
                  {i + 1}
                </b>
                <strong>{lesson.title}</strong>
                <small className="st-time">
                  <ReadingIcon kind="clock" />
                  {lesson.readingMinutes} min
                </small>
                <span className="st-open">
                  <span>Ler aula</span>
                  <ReadingIcon kind="arrow" />
                </span>
              </a>
            </li>
          ))}
        </ol>
        {train && (
          <footer>
            <Link href={`/treinos/${train}?etapa=${slug}`}>
              <DrawIcon
                stroke="M5 7h13a3 3 0 0 1 0 6H6a3 3 0 0 0 0 6h11 M4 5l-2 2 2 2 M17 16l3 3-3 3"
                size={17}
                weight={1.65}
              />
              Abrir treino da etapa
              <DrawIcon stroke="M4 12h15 m-6-6 6 6-6 6" size={15} weight={1.65} />
            </Link>
          </footer>
        )}
      </div>
    </details>
  );
}

function ReadingIcon({ kind }: { kind: "clock" | "arrow" }) {
  const size = kind === "clock" ? 14 : 15;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      aria-hidden="true"
    >
      {kind === "clock" ? (
        <path d="M21 12a9 9 0 1 1-18 0a9 9 0 0 1 18 0ZM12 6v6l4 2" />
      ) : (
        <path d="M4 12H19M13 6l6 6-6 6" />
      )}
    </svg>
  );
}
