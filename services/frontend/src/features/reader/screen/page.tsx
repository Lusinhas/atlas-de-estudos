import type { Reading } from "~/features/lesson/publication";
import { stageTarget, verifying } from "~/features/reader/completion";
import { ReaderHeader, Tools, useTextSize } from "~/features/reader/layout";
import { NotesPanel } from "~/features/reader/notes";
import { waiting } from "~/features/reader/progress";
import { Sequence } from "~/features/reader/sequence";
import { Sources } from "~/features/reader/sources";
import { Stage, StageNav } from "~/features/reader/stage";
import { Trail } from "~/features/reader/trail";
import { lessonTrail } from "~/features/study/routing";
import { GroupInlineMath } from "~/ui/content/prose";
import { Crumb } from "~/ui/page";
import { Lesson } from "./lesson";
import { useView, type View } from "./view";

interface PanelProps {
  view: View;
  size: number;
  resize: (size: number) => void;
}

export function Reader({ url, data }: { url: URL; data: Reading }) {
  const view = useView(url, data);
  const [size, resize] = useTextSize();
  const crumb = [...lessonTrail(data.lesson), { label: data.lesson.title }];
  const noun = view.strategy ? "estratégia" : "aula";

  return (
    <GroupInlineMath value>
      <div
        className="st-reader"
        data-area={view.strategy ? "training" : "study"}
        data-size={size}
        data-reader-mode={view.mode}
      >
        <Crumb trail={crumb} />
        <ReaderHeader data={data} questions={!!view.progress.version} />
        <div className="st-layout">
          <Trail
            label={`Etapas da ${noun}`}
            stages={view.stages}
            parts={view.parts}
            mode={view.mode}
            path={view.path}
            pending={waiting(view.progress)}
            change={view.change}
          />
          <Panel view={view} size={size} resize={resize} />
          {view.mode === "teoria" && <Sources data={data} />}
          <Sequence
            data={data}
            strategy={view.strategy}
            quick={view.mode !== "teoria"}
          />
        </div>
      </div>
    </GroupInlineMath>
  );
}

function Panel({ view, size, resize }: PanelProps) {
  const { data, mode, stages, path, progress } = view;
  const index = stages.findIndex((stage) => stage.key === mode);
  const tools = (
    <>
      <Tools
        lesson={data.lesson.id}
        reading={mode !== "rapida"}
        size={size}
        setSize={resize}
      />
      <NotesPanel
        key={data.lesson.slug}
        id={data.lesson.slug}
        title={data.lesson.title}
        url={path}
      />
    </>
  );
  const foot = (
    <StageNav
      stages={stages}
      mode={mode}
      path={path}
      next={stageTarget(data, stages, mode)}
      primary={!(mode === "exercicios" && verifying(progress))}
      change={view.change}
    />
  );

  return (
    <Stage
      mode={mode}
      place={`Etapa ${index + 1} de ${stages.length}`}
      name={stages[index]?.name ?? ""}
      tools={tools}
      foot={foot}
      body={view.body}
      label={view.label}
    >
      <Lesson view={view} />
    </Stage>
  );
}
