import { type ToggleEvent, useId } from "react";
import { lessonLabel } from "~/features/study/course";
import { Meter, Minutes } from "~/features/study/layout";
import { Icon, usePress } from "~/ui/elements";
import { type DirectoryProps, Entries } from "./entries";

export function Directory(props: DirectoryProps) {
  const { title, lessons, slug, number, strategy, completed } = props;
  const summary = usePress<HTMLElement>(true);
  const progress = useId();
  const total = lessons.length;
  const count = total.toLocaleString("pt-BR");
  const quantity = `${count} ${lessonLabel(lessons, strategy)}`;
  const minutes = lessons.reduce(
    (sum, lesson) => sum + (lesson.readingMinutes || 0),
    0,
  );
  const done = completed && lessons.filter(({ slug }) => completed.has(slug)).length;
  const name = number ? `Etapa ${number}. ${title}. ${quantity}` : undefined;
  const tracked = done !== undefined && total > 0;

  return (
    <details
      className="st-directory st-lessons disclosure"
      open={props.open}
      id={`etapa-${slug}`}
      data-unit={number === undefined || undefined}
      onToggle={keepInView}
    >
      <summary
        ref={summary}
        aria-label={name}
        aria-describedby={tracked ? progress : undefined}
      >
        <span className="st-marker" aria-hidden="true">
          {number ? String(number) : <Icon name="lesson" size={20} />}
        </span>
        <span className="st-line">
          <strong>{title}</strong>
          <span className="meta">
            <span>{total ? quantity : "Só treino"}</span>
            {minutes > 0 && <Minutes value={minutes} />}
          </span>
        </span>
        {tracked && (
          <span className="st-unit-progress" aria-hidden="true">
            <span id={progress}>
              <b>{done}</b>/{count} concluídas
            </span>
            <Meter label="Progresso da unidade" value={done} max={total} />
          </span>
        )}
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
