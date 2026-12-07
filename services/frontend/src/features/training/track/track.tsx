import { useMemo } from "react";
import type { Course } from "~/features/study/course";
import { Blank, Data, Panel } from "~/features/study/layout";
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
import { Crumb, PageHeader } from "~/ui/page";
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

  return (
    <>
      <Crumb trail={[places.training, { label: track.title }]} />
      <Head
        track={track}
        stages={stages}
        stage={stage}
        done={progress.done}
        path={path}
        member={progress.member}
      />
      {stage && (
        <Overview
          path={path}
          stage={stage}
          stages={stages}
          done={progress.done}
          member={progress.member}
        />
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
  const total = track.itemCount ?? 0;
  const share = total ? Math.min(100, Math.round((done.size / total) * 100)) : 0;
  const step = stage && nextStep(stage, stages, done, path);
  const facts: [string, string][] = [
    ["Etapas", String(track.stageCount ?? stages.length)],
    ["Atividades", String(total)],
    ...(member ? [["Concluído", `${share}%`] as [string, string]] : []),
  ];

  return (
    <PageHeader
      area="training"
      title={track.title}
      description={introduction(track)}
      actions={
        step && (
          <a className="button primary" href={step.href}>
            <span key={step.label} className="arrive">
              {step.label}
            </span>
            <Icon name="arrow" size={16} />
          </a>
        )
      }
    >
      <Data items={facts} />
    </PageHeader>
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
      <Blank action={action}>
        As atividades deste treino ainda não foram publicadas.
      </Blank>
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
