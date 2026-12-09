import { useMemo } from "react";
import type { Course } from "~/features/study/course";
import { About, Meter, Panel } from "~/features/study/layout";
import { PendingAction } from "~/features/study/progress";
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
import { Crumb, EmptyState, PageHeader } from "~/ui/page";
import { Activities } from "./activities";
import { Overview } from "./overview";

interface HeadProps {
  track: Course;
  stages: Stage[];
  stage?: Stage;
  done: Set<string>;
  path: string;
  member?: boolean;
  loading: boolean;
}

interface ProgressProps {
  done: number;
  total: number;
  loading: boolean;
}

export function Track({ url, data }: { url: URL; data: TrackData }) {
  const { track, stages } = data;
  const requested = url.searchParams.get("etapa");
  const stage = stages.find((entry) => entry.slug === requested) ?? stages[0];
  const sections = useMemo(() => groupedActivities(stage?.items), [stage]);
  const progress = useCourseProgress(stages, url.pathname);
  const path = url.pathname;
  const { done, member, loading } = progress;
  const ready = !!member && !loading;

  return (
    <>
      <Crumb trail={[places.training, { label: track.title }]} />
      <Head {...{ track, stages, stage, done, path, member, loading }} />
      <div className="detail st-detail">
        <div className="detail-main">
          {stage && stages.length > 1 && (
            <Overview {...{ path, stage, stages, done }} member={ready} />
          )}
          {progress.unavailable && (
            <p role="status" className="notice warning">
              O progresso não pôde ser carregado.
            </p>
          )}
          <Toast
            message={progress.error}
            tone="error"
            dismiss={progress.dismissError}
          />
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
        </div>
        <aside className="detail-rail" aria-label="Sobre o treino">
          <About
            title="Sobre o treino"
            course={track}
            description={introduction(track)}
          />
        </aside>
      </div>
    </>
  );
}

function Head({ track, stages, stage, done, path, member, loading }: HeadProps) {
  const total = stages.reduce((sum, entry) => sum + (entry.items?.length ?? 0), 0);
  const step = stage && nextStep(stage, stages, done, path);
  const pending = member === undefined || loading;
  const facts = [
    `Etapas: ${track.stageCount ?? stages.length}`,
    `Atividades: ${total}`,
  ];

  return (
    <PageHeader
      title={track.title}
      meta={facts}
      actions={
        step && (
          <div className="st-action">
            {pending ? <PendingAction /> : <Step href={step.href} label={step.label} />}
            {member !== false && (
              <Progress done={done.size} total={total} loading={pending} />
            )}
          </div>
        )
      }
    />
  );
}

function Step({ href, label }: { href: string; label: string }) {
  return (
    <a className="button primary st-resume" href={href} title={label}>
      <span key={label} className="arrive">
        {label}
      </span>
      <Icon name="arrow" size={16} />
    </a>
  );
}

function Progress({ done, total, loading }: ProgressProps) {
  if (loading) {
    return (
      <div className="st-progress pr-member" data-pending="" aria-hidden="true">
        <span className="skeleton" />
        <span className="skeleton" />
      </div>
    );
  }

  return (
    <div className="st-progress arrive">
      <Meter label="Seu progresso" value={done} max={total} />
      <span>
        <b>{done}</b> de {total} {total === 1 ? "atividade" : "atividades"}
      </span>
    </div>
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
