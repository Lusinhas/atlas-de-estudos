import { useMemo } from "react";
import { NumberContext, numbering } from "~/features/reading/boxes";
import { entries, sectionMinutes } from "~/features/reading/contents";
import { useTextSize } from "~/features/reading/layout";
import { modesFor } from "~/features/reading/modes";
import { useProgress } from "~/features/reading/progress";
import type { Reading } from "~/features/reading/publication";
import { lessonLink, lessonTrail } from "~/features/study/routing";
import { GroupInlineMath } from "~/ui/content/prose";
import { Crumb } from "~/ui/page";
import { useReaderMode } from "./mode";
import { exampleCount, Head, Pages, Rail } from "./parts";

const none: ReadonlyMap<string, number> = new Map();

export function Reader({ url, data }: { url: URL; data: Reading }) {
  const path = lessonLink(data.lesson);
  const modes = useMemo(() => modesFor(data), [data]);
  const { mode, change, panel } = useReaderMode(url, path, modes);
  const progress = useProgress(data.lesson, path);
  const links = useMemo(() => entries(data, mode), [data, mode]);
  const numbers = useMemo(() => numbering(links), [links]);
  const examples = useMemo(() => exampleCount(data), [data]);
  const minutes = useMemo(() => sectionMinutes(data), [data]);
  const strategy = data.lesson.course?.slug === "estrategias-de-prova";
  const view = {
    data,
    path,
    mode,
    modes,
    change,
    progress,
    strategy,
    links,
    examples,
    minutes: mode === "teoria" ? minutes : none,
  };
  const [size, resize] = useTextSize();
  const trail = [...lessonTrail(data.lesson), { label: data.lesson.title }];

  return (
    <GroupInlineMath value>
      <NumberContext value={numbers}>
        <div
          className="st-reader"
          data-area={strategy ? "training" : "study"}
          data-size={size}
          data-reader-mode={mode}
        >
          <Crumb trail={trail} />
          <div className="detail">
            <div className="detail-main st-reading">
              <Head view={view} size={size} resize={resize} />
              <div ref={panel} className="st-pages" key={mode}>
                <Pages view={view} />
              </div>
            </div>
            <Rail view={view} />
          </div>
        </div>
      </NumberContext>
    </GroupInlineMath>
  );
}
