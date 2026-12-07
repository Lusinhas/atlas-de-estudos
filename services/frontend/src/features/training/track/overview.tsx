import { amount, type Course } from "~/features/study/course";
import { Facts, Line } from "~/features/study/layout";
import type { Stage } from "~/features/training/stages";

interface Props {
  path: string;
  track: Course;
  stage: Stage;
  stages: Stage[];
  done: number;
}

export function Overview({ path, track, stage, stages, done }: Props) {
  return (
    <section className="st-overview" aria-label="Progresso e etapas">
      <Progress total={track.itemCount ?? 0} done={done} />
      <Stages path={path} stage={stage} stages={stages} />
    </section>
  );
}

function Progress({ total, done }: { total: number; done: number }) {
  const share = total ? Math.min(100, Math.round((done / total) * 100)) : 0;

  return (
    <div className="strip">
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
    </div>
  );
}

function Stages({ path, stage, stages }: Omit<Props, "track" | "done">) {
  return (
    <nav className="st-panel" aria-labelledby="training-stages">
      <header className="st-bar">
        <h2 id="training-stages">Etapas do treino</h2>
        <Facts items={[amount(stages.length, "etapa", "etapas")]} />
      </header>
      <ol className="st-rows">
        {stages.map((entry, index) => (
          <li key={entry.id}>
            <Line
              href={`${path}?etapa=${entry.slug}`}
              marker={index + 1}
              title={entry.title}
              facts={[amount(entry.items?.length, "atividade", "atividades")]}
              cue={entry === stage ? "Etapa atual" : "Abrir etapa"}
              current={entry === stage}
            />
          </li>
        ))}
      </ol>
    </nav>
  );
}
