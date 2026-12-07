import { useMemo } from "react";
import { useProgress } from "~/features/reading/actions";
import { Closing } from "~/features/reading/completion";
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
  const unlocked = progress.complete && progress.approved;
  const closing = mode !== "rapida" || unlocked;
  const reader = { path, strategy, change };

  return (
    <GroupInlineMath value>
      <div
        className="st-reader"
        data-area={strategy ? "training" : "study"}
        data-size={size}
        data-reader-mode={mode}
      >
        <ReaderHeader data={data} strategy={strategy} />
        <div className="detail">
          <div className="detail-main st-reading">
            <Tabs
              path={path}
              mode={mode}
              modes={modes}
              change={change}
              size={size}
              data={data}
              state={progress}
              setSize={resize}
              strategy={strategy}
            />
            <div ref={panel} className="st-pages" key={mode}>
              <Lesson mode={mode} data={data} progress={progress} reader={reader} />
              {closing && (
                <Closing
                  data={data}
                  path={path}
                  mode={mode}
                  progress={progress}
                  strategy={strategy}
                  change={change}
                />
              )}
            </div>
          </div>
          <aside className="detail-rail st-rail" aria-label="Navegação da aula">
            {mode !== "rapida" && (
              <Outline data={data} mode={mode} strategy={strategy} />
            )}
            <Sequence data={data} strategy={strategy} quick={mode !== "teoria"} />
          </aside>
        </div>
      </div>
    </GroupInlineMath>
  );
}
