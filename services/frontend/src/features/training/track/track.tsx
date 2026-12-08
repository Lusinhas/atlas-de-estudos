import { useMemo } from "react";
import type { Course } from "~/features/study/course";
import { CourseIcon, Data, Meter, Panel } from "~/features/study/layout";
import { places } from "~/features/study/routing";
import { introductions } from "~/features/training/directory/copy";
import {
  groupedActivities,
  nextStep,
  type Stage,
  type TrackData,
  useCourseProgress,
} from "~/features/training/stages";
import { Icon, Toast } from "~/ui/elements";
import { Crumb, EmptyState } from "~/ui/page";
import { Activities } from "./activities";
import { Overview } from "./overview";

interface HeadProps {
  track: Course;
  stages: Stage[];
  stage?: Stage;
  done: Set<string>;
  path: string;
  member?: boolean;
}

export function Track({ url, data }: { url: URL; data: TrackData }) {
  const { track, stages } = data;
  const requested = url.searchParams.get("etapa");
  const stage = stages.find((entry) => entry.slug === requested) ?? stages[0];
  const sections = useMemo(() => groupedActivities(stage?.items), [stage]);
  const progress = useCourseProgress(stages, url.pathname);
  const path = url.pathname;
  const { done, member } = progress;

  return (
    <>
      <Crumb trail={[places.training, { label: track.title }]} />
      <Head {...{ track, stages, stage, done, path, member }} />
      {stage && stages.length > 1 && (
        <Overview {...{ path, stage, stages, done, member }} />
      )}
      {progress.unavailable && (
        <p role="status" className="notice warning">
          O progresso não pôde ser carregado.
        </p>
      )}
      <Toast message={progress.error} tone="error" dismiss={progress.dismissError} />
      {stage ? (
        <Activities
          stage={stage}
          stages={stages}
          sections={sections}
          progress={progress}
        />
      ) : (
        <Vacant />
      )}
    </>
  );
}

function Head({ track, stages, stage, done, path, member }: HeadProps) {
  const total = stages.reduce((sum, entry) => sum + (entry.items?.length ?? 0), 0);
  const step = stage && nextStep(stage, stages, done, path);
  const facts: [string, string][] = [
    ["Etapas", String(track.stageCount ?? stages.length)],
    ["Atividades", String(total)],
  ];

  return (
    <header className="st-cover">
      <span className="st-cover-icon" aria-hidden="true">
        <CourseIcon course={track} size={64} />
      </span>
      <div className="st-cover-copy">
        <h1>{track.title}</h1>
        <p>{introduction(track)}</p>
        <Data items={facts} />
        {member && (
          <div className="st-cover-progress arrive">
            <Meter label="Seu progresso" value={done.size} max={total} />
            <span>
              <b>{done.size}</b> de {total} {total === 1 ? "atividade" : "atividades"}
            </span>
          </div>
        )}
      </div>
      {step && (
        <div className="st-cover-actions">
          <a className="button primary st-resume" href={step.href} title={step.label}>
            <span key={step.label} className="arrive">
              {step.label}
            </span>
            <Icon name="arrow" size={16} />
          </a>
        </div>
      )}
    </header>
  );
}

function Vacant() {
  const action = (
    <a className="button" href="/treinos">
      Ver todos os treinos
    </a>
  );

  return (
    <Panel title="Etapas do treino">
      <EmptyState status icon="track" title="Atividades em preparação" action={action}>
        As atividades deste treino ainda não foram publicadas.
      </EmptyState>
    </Panel>
  );
}

function introduction(track: Course) {
  const description = track.description?.trim();

  if (description && description !== `Etapas de ${track.title}.`) {
    return description;
  }

  return introductions[track.slug] ?? description ?? "";
}
