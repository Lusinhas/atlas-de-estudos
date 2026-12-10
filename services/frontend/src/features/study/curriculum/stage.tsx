import type { ToggleEvent } from "react";
import type { Lesson } from "~/features/lesson/publication";
import { lessonLabel } from "~/features/study/course";
import { Line, Minutes } from "~/features/study/layout";
import { lessonLink } from "~/features/study/routing";
import { Prose } from "~/ui/content/prose";
import { Icon, usePress } from "~/ui/elements";

interface OverviewProps {
  lessons: Lesson[];
  label: string;
  done?: number;
}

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
      onToggle={keepInView}
    >
      <summary ref={summary} aria-label={name}>
        <span className="st-marker" aria-hidden="true">
          {number ? String(number) : <Icon name="lesson" size={16} />}
        </span>
        <span className="st-line">
          <strong>{title}</strong>
          <Overview
            lessons={lessons}
            label={lessonLabel(lessons, strategy)}
            done={completed && done}
          />
        </span>
        <span className="st-caret" aria-hidden="true">
          <Icon name="down" size={16} />
        </span>
      </summary>
      <div className="disclosure-content">
        <Entries {...props} />
      </div>
    </details>
  );
}

function keepInView({ currentTarget: unit }: ToggleEvent<HTMLDetailsElement>) {
  const summary = unit.firstElementChild;

  if (unit.open || !summary) {
    return;
  }

  const stuck = Number.parseFloat(getComputedStyle(summary).top) || 0;
  const offset = unit.getBoundingClientRect().top - stuck;

  if (offset < 0) {
    window.scrollBy({ top: offset, behavior: "instant" });
  }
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
                detail={
                  lesson.subtitle && <Prose compact="label" text={lesson.subtitle} />
                }
                meta={
                  lesson.readingMinutes > 0 && <Minutes value={lesson.readingMinutes} />
                }
                done={completed?.has(lesson.slug)}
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

function Overview({ lessons, label, done }: OverviewProps) {
  const minutes = lessons.reduce(
    (sum, lesson) => sum + (lesson.readingMinutes || 0),
    0,
  );

  if (!lessons.length) {
    return <span className="meta">Só treino</span>;
  }

  return (
    <span className="meta">
      <span>
        <span>
          <b>{lessons.length.toLocaleString("pt-BR")}</b> {label}
        </span>
      </span>
      {minutes > 0 && <Minutes value={minutes} />}
      {done !== undefined && (
        <span aria-hidden="true">
          <span>
            <b>{done}</b>/{lessons.length} concluídas
          </span>
        </span>
      )}
    </span>
  );
}
