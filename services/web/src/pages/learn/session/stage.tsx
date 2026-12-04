import type { TrainingTrackDetailDto } from "@atlas/core";
import { Link } from "react-router";
import { Icon } from "@/ui";
import type { Activity } from "../track/activity";
import { TrackCompletion } from "../track/completion";
import { stageDescription } from "./boundary";
import { activityGroups } from "./groups";

interface Props {
  stage: TrainingTrackDetailDto["stages"][number];
  finished: Set<string>;
  busy: boolean;
  update(id: string): Promise<void>;
}

export function TrackStage({ stage, finished, busy, update }: Props) {
  const groups = activityGroups(stage.items);
  const total = groups.reduce((sum, group) => sum + group.entries.length, 0);
  const description = stageDescription(
    stage.description,
    stage.items.flatMap((item) => item.lesson?.title ?? []),
  );

  return (
    <section className="trackStage" aria-labelledby="training-stage">
      <header className="trackHeading">
        <h2 id="training-stage">{stage.title}</h2>
        <span className="trackAmount">
          <b>{total}</b> {total === 1 ? "atividade" : "atividades"}
        </span>
      </header>
      {description && <p>{description}</p>}
      {groups.map(({ kind, title, cue, start, entries }) => (
        <section key={kind} className="trackGroup" aria-labelledby={`grupo-${kind}`}>
          <h3 id={`grupo-${kind}`}>{title}</h3>
          <ol className="trackActivities" start={start}>
            {entries.map((entry, i) => (
              <ActivityRow
                key={entry.id}
                entry={entry}
                number={start + i}
                cue={cue}
                done={finished.has(entry.id)}
                busy={busy}
                update={update}
              />
            ))}
          </ol>
        </section>
      ))}
    </section>
  );
}

interface RowProps {
  entry: Activity;
  number: number;
  cue: string;
  done: boolean;
  busy: boolean;
  update: Props["update"];
}

function ActivityRow({ entry, number, cue, done, busy, update }: RowProps) {
  const label = [entry.meta, entry.title].filter(Boolean).join(" · ");

  return (
    <li data-done={done || undefined}>
      <div className="trackResource">
        <span className="activityNumber" aria-hidden="true">
          {number}
        </span>
        <span className="activityCopy">
          <strong>{entry.title}</strong>
          {entry.note && <span>{entry.note}</span>}
          {entry.meta && (
            <small className="activityDetail">
              {entry.kind === "lessons" && <Icon name="clock" size={14} />}
              {entry.meta}
            </small>
          )}
        </span>
      </div>
      <div className="activityActions">
        <Link
          className="button light compact"
          to={entry.to}
          viewTransition
          aria-label={`${cue}: ${label}`}
        >
          {cue} <Icon name="arrow" size={15} />
        </Link>
        <TrackCompletion
          done={done}
          busy={busy}
          label={`${cue} · ${label}`}
          update={() => update(entry.id)}
        />
      </div>
    </li>
  );
}
