import { useMemo } from "react";
import type { Course } from "~/features/study/course";
import { Banner, Link, Trail } from "~/features/study/layout";
import { descriptions } from "~/features/training/directory/copy";
import { Icon } from "~/ui/elements";
import { groupedActivities } from "./activity";
import type { Stage } from "./outline";
import { useCourseProgress } from "./progress";

export interface TrackData {
  track: Course;
  stages: Stage[];
}

export function Track({ url, data }: { url: URL; data: TrackData }) {
  const { track, stages } = data;
  const stage =
    stages.find((s) => s.slug === url.searchParams.get("etapa")) ?? stages[0];
  const sections = useMemo(() => groupedActivities(stage?.items), [stage]);
  const { done, error, toggle } = useCourseProgress(stages, url.pathname);

  return (
    <>
      <Trail
        items={[
          ["Início", "/"],
          ["Treinos guiados", "/treinos"],
        ]}
      />
      <Banner
        title={track.title}
        image={`/art/tracks/${track.slug}.webp`}
        description={
          track.slug === "matematica"
            ? "Comece por frações e proporções. Use essas relações para modelar o crescimento de uma quantidade e calcular probabilidades."
            : (descriptions[track.slug] ?? track.description ?? "")
        }
      />
      <section className="st-progress st-box">
        <div>
          <strong>Seu progresso</strong>
          <small>
            {done.size} de {track.itemCount} atividades
          </small>
          <progress
            aria-label="Seu progresso"
            max={track.itemCount || 1}
            value={done.size}
          />
        </div>
        <label>
          Escolher etapa
          <span className="pr-select">
            <select
              value={`${url.pathname}?etapa=${stage?.slug}`}
              onChange={(e) => {
                location.href = e.currentTarget.value;
              }}
            >
              {stages.map((s, i) => (
                <option key={s.id} value={`${url.pathname}?etapa=${s.slug}`}>
                  {i + 1}. {s.title}
                </option>
              ))}
            </select>
            <Icon name="down" size={16} />
          </span>
        </label>
      </section>
      {error && <p role="status">{error}</p>}
      {stage && (
        <section className="st-activities">
          <header>
            <h2>{stage.title}</h2>
            <small>
              <b>{stage.items?.length}</b> atividades
            </small>
          </header>
          {sections.map(([title, items]) => (
            <section key={title}>
              <h3>{title}</h3>
              <ol className="st-box">
                {items.map(({ item, number, destination }) => {
                  const complete = done.has(item.id);

                  return (
                    <li
                      key={item.id}
                      className={item.question ? "st-question-row" : undefined}
                    >
                      <div
                        className="st-activity-name"
                        data-lesson={item.lesson ? true : undefined}
                      >
                        <b className="st-number">{number}</b>
                        {item.lesson ? (
                          <a
                            className="st-lesson-title"
                            href={destination.href}
                            title={destination.title}
                          >
                            {destination.title}
                          </a>
                        ) : (
                          <div>
                            <strong>{destination.title}</strong>
                            <small>{destination.detail}</small>
                          </div>
                        )}
                        {destination.minutes !== undefined && (
                          <time dateTime={`PT${destination.minutes}M`}>
                            {destination.minutes} min<span> de leitura</span>
                          </time>
                        )}
                      </div>
                      <div className="st-activity-actions">
                        <Link href={destination.href} primary={!!item.question}>
                          {destination.label}
                          <Icon name="arrow" size={15} />
                        </Link>
                        <button
                          type="button"
                          className={item.question ? "st-btn" : "st-btn st-primary"}
                          aria-pressed={complete}
                          aria-label={
                            (complete ? "Reabrir" : "Concluir") +
                            ": " +
                            destination.label +
                            " · " +
                            destination.title
                          }
                          onClick={() => toggle(item.id, destination.title)}
                        >
                          <Icon name="check" size={15} />
                          {complete ? "Concluída" : "Concluir"}
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}
        </section>
      )}
    </>
  );
}
