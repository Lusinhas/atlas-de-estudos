import type { TrainingTrackDetailDto } from "@atlas/core";
import { useId } from "react";
import { useNavigate } from "react-router";

interface Props {
  stages: TrainingTrackDetailDto["stages"];
  selected?: string;
  href(slug: string): string;
  done: number;
  total: number;
}

export function TrackProgress({ stages, selected, href, done, total }: Props) {
  const id = useId();
  const navigate = useNavigate();

  return (
    <section className="trackOverview" aria-label="Progresso e etapas">
      <div className="trackCounter">
        <label htmlFor={id}>
          Seu progresso{" "}
          <strong>
            {done} de {total} atividades
          </strong>
        </label>
        <progress id={id} value={done} max={Math.max(total, 1)} />
      </div>
      {stages.length > 0 && (
        <label className="field trackPicker">
          Escolher etapa
          <select
            data-siblings="stages"
            value={selected ? href(selected) : ""}
            onChange={(event) =>
              void navigate(event.currentTarget.value, { preventScrollReset: true })
            }
          >
            {stages.map((stage, index) => (
              <option key={stage.id} value={href(stage.slug)}>
                {index + 1}. {stage.title}
              </option>
            ))}
          </select>
        </label>
      )}
    </section>
  );
}
