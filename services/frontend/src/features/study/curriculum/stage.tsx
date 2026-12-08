import type { Lesson } from "~/features/reading/publication";
import { lessonLabel } from "~/features/study/course";
import { Done, Line, Minutes } from "~/features/study/layout";
import { lessonLink } from "~/features/study/routing";
import { Icon, usePress } from "~/ui/elements";

interface Props {
  title: string;
  lessons: Lesson[];
  slug: string;
  course: string;
  open?: boolean;
  number?: number;
  train?: string;
  strategy?: boolean;
  completed?: Set<string>;
}

export function Directory(props: Props) {
  const { title, lessons, slug, number, strategy, completed } = props;
  const summary = usePress<HTMLElement>(true);
  const count = lessons.length.toLocaleString("pt-BR");
  const quantity = `${count} ${lessonLabel(lessons, strategy)}`;
  const done = lessons.filter((lesson) => completed?.has(lesson.slug)).length;
  const name = number ? `Etapa ${number}. ${title}. ${quantity}` : undefined;

  return (
    <details
      className="st-directory disclosure"
      open={props.open}
      id={`etapa-${slug}`}
      data-unit={number === undefined || undefined}
    >
      <summary ref={summary} aria-label={name}>
        <span className="st-marker" aria-hidden="true">
          {number ? String(number) : <Icon name="lesson" size={16} />}
        </span>
        <span className="st-line">
          <strong>{title}</strong>
          <Overview lessons={lessons} quantity={quantity} />
        </span>
        {completed && lessons.length > 0 && (
          <span className="st-tally-mini" aria-hidden="true">
            {done}/{lessons.length}
          </span>
        )}
        <span className="st-fold" aria-hidden="true">
          <Icon name="down" size={16} />
        </span>
      </summary>
      <div className="disclosure-content">
        <Entries {...props} />
      </div>
    </details>
  );
}

function Entries(props: Props) {
  const { lessons, course, number, train, slug, strategy, completed } = props;
  const list = strategy ? "Estratégias disponíveis" : "Aulas da unidade";

  return (
    <>
      {lessons.length > 0 && (
        <ol className="st-rows" aria-label={train ? "Aulas da sequência" : list}>
          {lessons.map((lesson, index) => (
            <li key={lesson.id}>
              <Line
                href={lessonLink(lesson, course)}
                marker={number ? `${number}.${index + 1}` : String(index + 1)}
                title={lesson.title}
                detail={lesson.subtitle}
                meta={
                  lesson.readingMinutes > 0 && <Minutes value={lesson.readingMinutes} />
                }
                status={completed?.has(lesson.slug) && <Done />}
              />
            </li>
          ))}
        </ol>
      )}
      {!lessons.length && (
        <p className="st-note">Esta etapa tem só atividades de treino.</p>
      )}
      {train && (
        <Line
          href={`/treinos/${train}?etapa=${slug}`}
          marker={<Icon name="track" size={16} />}
          title="Praticar esta etapa"
          detail="Atividades do treino guiado"
        />
      )}
    </>
  );
}

function Overview({ lessons, quantity }: { lessons: Lesson[]; quantity: string }) {
  const minutes = lessons.reduce(
    (sum, lesson) => sum + (lesson.readingMinutes || 0),
    0,
  );

  return (
    <span className="meta st-summary-meta">
      <span>{lessons.length ? quantity : "Só treino"}</span>
      {minutes > 0 && <Minutes value={minutes} />}
    </span>
  );
}
