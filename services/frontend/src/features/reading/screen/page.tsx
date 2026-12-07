import { useMemo } from "react";
import { Exercises, type Progress, useProgress } from "~/features/reading/actions";
import { Closing } from "~/features/reading/completion";
import { Examples } from "~/features/reading/content";
import {
  type Mode,
  modesFor,
  ReaderHeader,
  Sequence,
  Tabs,
  useTextSize,
} from "~/features/reading/layout";
import { Circuit, Interest } from "~/features/reading/pilots";
import type { Reading } from "~/features/reading/publication";
import { Theory } from "~/features/reading/sections";
import { lessonLink } from "~/features/study/routing";
import { GroupInlineMath } from "~/ui/content/prose";
import { useReaderMode } from "./mode";
import { Quick } from "./quick";

export function Reader({ url, data }: { url: URL; data: Reading }) {
  const { lesson } = data;
  const path = lessonLink(lesson);
  const modes = useMemo(() => modesFor(data), [data]);
  const { mode, change, panel } = useReaderMode(url, path, modes);
  const strategy = lesson.course?.slug === "estrategias-de-prova";
  const progress = useProgress(lesson, path);
  const [size, resize] = useTextSize();

  return (
    <GroupInlineMath value>
      <div
        className="st-reader"
        data-area={strategy ? "training" : "study"}
        data-size={size}
        data-reader-mode={mode}
      >
        <ReaderHeader data={data} strategy={strategy} />
        <div className="st-reading">
          <Tabs
            path={path}
            mode={mode}
            modes={modes}
            change={change}
            size={size}
            data={data}
            locked={!(progress.complete && progress.approved)}
            setSize={resize}
          />
          <div ref={panel} className="st-pages" key={mode}>
            <Lesson mode={mode} data={data} path={path} progress={progress} />
            {mode !== "rapida" && (
              <Closing
                data={data}
                path={path}
                progress={progress}
                strategy={strategy}
              />
            )}
          </div>
        </div>
        <Sequence data={data} strategy={strategy} quick={mode !== "teoria"} />
      </div>
    </GroupInlineMath>
  );
}

interface LessonProps {
  mode: Mode;
  data: Reading;
  path: string;
  progress: Progress;
}

function Lesson({ mode, data, path, progress }: LessonProps) {
  const { lesson } = data;

  if (mode === "exemplos") {
    return <Examples data={data} />;
  }

  if (mode === "exercicios") {
    return <Exercises data={data} path={path} progress={progress} />;
  }

  if (mode === "rapida") {
    return <Quick data={data} path={path} progress={progress} />;
  }

  return (
    <>
      {lesson.urlSlug === "exponenciais-juros-e-meia-vida" && (
        <Interest id={lesson.id} />
      )}
      {lesson.urlSlug === "corrente-circuitos-e-consumo-de-energia" && (
        <Circuit id={lesson.id} />
      )}
      <Theory data={data} />
    </>
  );
}
