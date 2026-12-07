import { ActivityCompletion } from "~/features/training/completion";
import type { Entry } from "~/features/training/stages";
import { Icon } from "~/ui/elements";

interface Props {
  entry: Entry;
  complete: boolean;
  member?: boolean;
  toggle: (id: string, title: string) => Promise<boolean>;
}

export function Row({ entry, complete, member, toggle }: Props) {
  const { item, number, destination } = entry;
  const minutes = destination.minutes;
  const duration = minutes === undefined ? undefined : `${minutes} min de leitura`;
  const activity = [destination.label, duration, destination.title];

  return (
    <li value={number} data-kind={item.kind} data-done={complete || undefined}>
      <div className="st-activity" data-visitor={member === false || undefined}>
        {member !== false && (
          <div className="st-activity-state">
            <ActivityCompletion
              complete={complete}
              description={activity.filter(Boolean).join(" · ")}
              toggle={() => toggle(item.id, destination.title)}
            />
          </div>
        )}
        <b className="st-index" aria-hidden="true">
          {number}
        </b>
        <div className="st-text">
          {item.lesson ? (
            <a className="st-title" href={destination.href} title={destination.title}>
              {destination.title}
            </a>
          ) : (
            <strong>{destination.title}</strong>
          )}
          {destination.detail && <small>{destination.detail}</small>}
          {duration && (
            <time dateTime={`PT${minutes}M`}>
              <Icon name="clock" size={16} />
              {duration}
            </time>
          )}
          {destination.note && <p>{destination.note}</p>}
        </div>
        <a className="st-go" href={destination.href}>
          {destination.label}
          <Icon name="arrow" size={16} />
        </a>
      </div>
    </li>
  );
}
