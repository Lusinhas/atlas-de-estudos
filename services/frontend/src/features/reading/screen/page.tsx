import { useMemo } from "react";
import { useProgress } from "~/features/reading/actions";
import { Closing, Status } from "~/features/reading/completion";
import { Outline } from "~/features/reading/contents";
import { modesFor, ReaderHeader, Tabs, useTextSize } from "~/features/reading/layout";
import type { Reading } from "~/features/reading/publication";
import { Sequence } from "~/features/reading/sequence";
import { lessonLink } from "~/features/study/routing";
import { GroupInlineMath } from "~/ui/content/prose";
import { Lesson } from "./lesson";
import { useReaderMode } from "./mode";

export function Reader({ url, data }: { url: URL; data: Reading }) {
  const { lesson } = data;
  const path = lessonLink(lesson);
  const modes = useMemo(() => modesFor(data), [data]);
  const { mode, change, panel } = useReaderMode(url, path, modes);
  const strategy = lesson.course?.slug === "estrategias-de-prova";
  const progress = useProgress(lesson, path);
  const [size, resize] = useTextSize();
  const reading = mode !== "rapida";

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
            strategy={strategy}
          />
          <div ref={panel} className="st-pages" key={mode}>
            <Lesson mode={mode} data={data} path={path} progress={progress} />
            {reading && (
              <Closing
                data={data}
                path={path}
                progress={progress}
                strategy={strategy}
              />
            )}
          </div>
        </div>
        <aside className="st-rail" aria-label="Navegação da aula">
          {reading && <Outline data={data} mode={mode} strategy={strategy} />}
          {reading && <Status id={lesson.id} path={path} progress={progress} />}
          <Sequence data={data} strategy={strategy} quick={mode !== "teoria"} />
        </aside>
      </div>
    </GroupInlineMath>
  );
}
