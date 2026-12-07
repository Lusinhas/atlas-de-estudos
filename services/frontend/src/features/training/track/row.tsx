import { useId } from "react";
import { Done } from "~/features/study/layout";
import { ActivityCompletion } from "~/features/training/completion";
import type { Entry } from "~/features/training/stages";
import { Icon } from "~/ui/elements";

interface Props {
  entry: Entry;
  complete: boolean;
  member?: boolean;
  toggle: (id: string, title: string) => Promise<boolean>;
}

const kinds: Record<string, string> = {
  Aulas: "Aula",
  "Exercícios do Atlas": "Exercício",
  "Questões de vestibular": "Questão",
  Redações: "Redação",
};

export function Row({ entry, complete, member, toggle }: Props) {
  const { item, number, destination } = entry;
  const title = useId();
  const minutes = destination.minutes;
  const duration = minutes === undefined ? undefined : `${minutes} min de leitura`;
  const activity = [destination.label, duration, destination.title];

  return (
    <li value={number} data-kind={item.kind} data-done={complete || undefined}>
      <div className="st-activity">
        {member ? (
          <ActivityCompletion
            complete={complete}
            description={activity.filter(Boolean).join(" · ")}
            toggle={() => toggle(item.id, destination.title)}
          />
        ) : (
          <span className="st-index" aria-hidden="true">
            {number}
          </span>
        )}
        <a className="st-activity-link" href={destination.href} aria-labelledby={title}>
          <span className="st-text">
            <strong id={title} title={destination.title}>
              {destination.title}
            </strong>
            {destination.detail && <small>{destination.detail}</small>}
            <span className="st-facts">
              <span>{kinds[destination.group] ?? "Atividade"}</span>
              {duration && (
                <span>
                  <time dateTime={`PT${minutes}M`}>{duration}</time>
                </span>
              )}
              {complete && <Done />}
            </span>
            {destination.note && <p>{destination.note}</p>}
          </span>
          <Icon name="next" size={16} />
        </a>
      </div>
    </li>
  );
}
