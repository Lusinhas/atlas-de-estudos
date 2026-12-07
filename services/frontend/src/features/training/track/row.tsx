import { ActivityCompletion } from "~/features/training/completion";
import type { Entry } from "~/features/training/stages";
import { AtlasIcon } from "~/ui/elements";

interface Props {
  entry: Entry;
  complete: boolean;
  toggle: (id: string, title: string) => Promise<boolean>;
}

export function Row({ entry, complete, toggle }: Props) {
  const { item, number, destination } = entry;
  const minutes = destination.minutes;
  const duration = minutes === undefined ? undefined : `${minutes} min de leitura`;
  const activity = [destination.label, duration, destination.title];

  return (
    <li value={number} data-kind={item.kind} data-done={complete || undefined}>
      <div className="st-activity">
        <b className="st-index" aria-hidden="true">
          {number}
        </b>
        <div className="st-text">
          {item.lesson ? (
            <a className="st-title" href={destination.href} title={destination.title}>
              {destination.title}
            </a>
          ) : (
            <>
              {destination.detail && (
                <small className="eyebrow">{destination.detail}</small>
              )}
              <strong>{destination.title}</strong>
            </>
          )}
          {duration && (
            <time className="eyebrow" dateTime={`PT${minutes}M`}>
              <AtlasIcon name="clock" size={16} />
              {duration}
            </time>
          )}
          {destination.note && <p>{destination.note}</p>}
        </div>
      </div>
      <div className="st-activity-actions">
        <a className="button small" href={destination.href}>
          {destination.label}
          <AtlasIcon name="arrow" size={16} />
        </a>
        <ActivityCompletion
          complete={complete}
          description={activity.filter(Boolean).join(" · ")}
          toggle={() => toggle(item.id, destination.title)}
        />
      </div>
    </li>
  );
}
