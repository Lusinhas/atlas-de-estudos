import { type Course, groups } from "~/features/study/course";
import { Banner, Link, Trail } from "~/features/study/layout";
import { descriptions } from "~/features/training/directory/copy";
import { Icon } from "~/ui/elements";
import { target } from "./activity";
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
            {done.length} de {track.itemCount} atividades
          </small>
          <progress
            aria-label="Seu progresso"
            max={track.itemCount || 1}
            value={done.length}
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
          {groups(stage.items ?? [], (i) => target(i).group).map(([title, items]) => (
            <section key={title}>
              <h3>{title}</h3>
              <ol className="st-box">
                {items.map((item) => {
                  const v = target(item);
                  const complete = done.includes(item.id);

                  return (
                    <li
                      key={item.id}
                      className={item.question ? "st-question-row" : undefined}
                    >
                      <div
                        className="st-activity-name"
                        data-lesson={item.lesson ? true : undefined}
                      >
                        <b className="st-number">
                          {(stage.items?.indexOf(item) ?? 0) + 1}
                        </b>
                        {item.lesson ? (
                          <a className="st-lesson-title" href={v.href} title={v.title}>
                            {v.title}
                          </a>
                        ) : (
                          <div>
                            <strong>{v.title}</strong>
                            <small>{v.detail}</small>
                          </div>
                        )}
                        {v.minutes !== undefined && (
                          <time dateTime={`PT${v.minutes}M`}>
                            {v.minutes} min<span> de leitura</span>
                          </time>
                        )}
                      </div>
                      <div className="st-activity-actions">
                        <Link href={v.href} primary={!!item.question}>
                          {v.label}
                          <Icon name="arrow" size={15} />
                        </Link>
                        <button
                          type="button"
                          className={item.question ? "st-btn" : "st-btn st-primary"}
                          aria-pressed={complete}
                          aria-label={
                            (complete ? "Reabrir" : "Concluir") +
                            ": " +
                            v.label +
                            " · " +
                            v.title
                          }
                          onClick={() => toggle(item)}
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
