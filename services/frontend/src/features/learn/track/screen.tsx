import { useLoaderData } from "react-router";
import { Page } from "@/ui";
import { trackPresentation } from "@/ui/art/tracks";
import { CourseGate } from "../../pilots/challenge";
import { TrackProgress, TrackStage } from "../session";
import type { loader } from "./index";
import { useProgress } from "./progress";

export default function Track() {
  const data = useLoaderData<typeof loader>();
  const { track, stages } = data;
  const { finished, total, stage, busy, feedback, stagePath, update } =
    useProgress(data);

  const presentation = trackPresentation(track);
  const content = (
    <Page
      title={track.title}
      description={presentation.description}
      art={presentation.art}
      cover={track.cover}
      back={["/treinos", "Treinos guiados"]}
    >
      <TrackProgress
        stages={stages}
        selected={stage?.slug}
        href={stagePath}
        done={finished.size}
        total={total}
      />
      {stage && (
        <TrackStage stage={stage} finished={finished} busy={busy} update={update} />
      )}
      {!stage && <p>As atividades deste treino ainda não foram publicadas.</p>}
      <p className="trackFeedback" role="status">
        {feedback}
      </p>
    </Page>
  );

  const courses = new Set(
    stages.flatMap((part) =>
      part.items.flatMap((item) =>
        item.lesson?.courseSlug ? [item.lesson.courseSlug] : [],
      ),
    ),
  );
  const [course] = courses;

  return courses.size === 1 && course ? (
    <CourseGate key={course} course={course} title={track.title}>
      {content}
    </CourseGate>
  ) : (
    content
  );
}
