import { useMemo } from "react";
import { amount, type Course } from "~/features/study/course";
import { Banner, Blank, Panel } from "~/features/study/layout";
import { places } from "~/features/study/routing";
import { introductions } from "~/features/training/directory/copy";
import {
  groupedActivities,
  type TrackData,
  useCourseProgress,
} from "~/features/training/stages";
import { Toast } from "~/ui/elements";
import { Crumb } from "~/ui/page";
import { Activities } from "./activities";
import { Overview } from "./overview";

export function Track({ url, data }: { url: URL; data: TrackData }) {
  const { track, stages } = data;
  const requested = url.searchParams.get("etapa");
  const stage = stages.find((entry) => entry.slug === requested) ?? stages[0];
  const sections = useMemo(() => groupedActivities(stage?.items), [stage]);
  const progress = useCourseProgress(stages, url.pathname);

  return (
    <>
      <Crumb trail={[places.training, { label: track.title }]} />
      <Banner
        area="training"
        eyebrow="Treino guiado"
        title={track.title}
        image={`/art/tracks/${track.slug}.webp`}
        description={introduction(track)}
        facts={[
          amount(track.stageCount ?? stages.length, "etapa", "etapas"),
          amount(track.itemCount, "atividade", "atividades"),
        ]}
      />
      {stage && (
        <Overview
          path={url.pathname}
          track={track}
          stage={stage}
          stages={stages}
          done={progress.done.size}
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
          position={stages.indexOf(stage) + 1}
          total={stages.length}
          sections={sections}
          progress={progress}
        />
      ) : (
        <Vacant />
      )}
    </>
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
