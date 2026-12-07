import { amount, type Course } from "~/features/study/course";
import type { Stage } from "~/features/training/stages";

interface Props {
  path: string;
  track: Course;
  stage?: Stage;
  stages: Stage[];
  done: number;
}

export function Overview({ path, track, stage, stages, done }: Props) {
  const total = track.itemCount ?? 0;
  const share = total ? Math.min(100, Math.round((done / total) * 100)) : 0;

  return (
    <section className="st-strip st-overview" aria-label="Progresso e etapas">
      <div className="st-progress">
        <strong className="st-share" aria-hidden="true">
          {share}%
        </strong>
        <span className="st-caption" aria-hidden="true">
          Seu progresso
        </span>
        <progress aria-label="Seu progresso" max={total || 1} value={done} />
        <span className="st-count">
          <b>{done}</b> de {amount(total, "atividade", "atividades")}
        </span>
      </div>
      <label className="st-field st-choice">
        <span>Escolher etapa</span>
        <select
          value={`${path}?etapa=${stage?.slug}`}
          onChange={(event) => {
            location.href = event.currentTarget.value;
          }}
        >
          {stages.map((entry, index) => (
            <option key={entry.id} value={`${path}?etapa=${entry.slug}`}>
              {index + 1}. {entry.title}
            </option>
          ))}
        </select>
      </label>
    </section>
  );
}
