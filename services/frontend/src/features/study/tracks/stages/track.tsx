import { type Course, groups } from "~/features/study/course";
import { Banner, Link, Trail } from "~/features/study/layout";
import { descriptions } from "~/features/study/tracks/directory/copy";
import { useCourseProgress } from "~/features/study/tracks/progress";
import { target } from "./activity";
import type { Stage } from "./outline";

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
          <progress max={track.itemCount || 1} value={done.length} />
        </div>
        <label>
          Escolher etapa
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
        </label>
      </section>
      {error && <p role="status">{error}</p>}
      {stage && (
        <section className="st-activities">
          <h2>
            {stage.title}
            <small>{stage.items?.length} atividades</small>
          </h2>
          {groups(stage.items ?? [], (i) => target(i).group).map(([title, items]) => (
            <section key={title}>
              <h3>{title}</h3>
              <ol className="st-box">
                {items.map((item, i) => {
                  const v = target(item);
                  const complete = done.includes(item.id);
                  return (
                    <li key={item.id}>
                      <b className="st-number">{i + 1}</b>
                      <div>
                        <strong>{v.title}</strong>
                        <small>{v.detail}</small>
                      </div>
                      <Link href={v.href}>{v.label} →</Link>
                      <button
                        type="button"
                        className="st-btn st-primary"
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
                        ✓  {complete ? "Concluída" : "Concluir"}
                      </button>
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
