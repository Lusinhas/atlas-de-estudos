import { Closing } from "~/features/reading/completion";
import {
  type Entry,
  entries,
  type Flow,
  Fold,
  Outline,
} from "~/features/reading/contents";
import { availableExamples } from "~/features/reading/examples";
import { ReaderHeader, Tools } from "~/features/reading/layout";
import { type Mode, Steps } from "~/features/reading/modes";
import type { Progress } from "~/features/reading/progress";
import type { Reading } from "~/features/reading/publication";
import { Sequence } from "~/features/reading/sequence";
import { Lesson } from "./lesson";
import type { Change } from "./mode";

export interface View {
  data: Reading;
  path: string;
  mode: Mode;
  modes: readonly Mode[];
  change: Change;
  progress: Progress;
  strategy: boolean;
  links: Entry[];
  examples: number;
  minutes: ReadonlyMap<string, number>;
}

interface HeadProps {
  view: View;
  size: number;
  resize: (size: number) => void;
}

export function Head({ view, size, resize }: HeadProps) {
  const { data, mode, strategy } = view;
  const tools = (
    <Tools
      lesson={data.lesson.id}
      reading={mode !== "rapida"}
      size={size}
      setSize={resize}
    />
  );
  const steps = (
    <Steps
      mode={mode}
      modes={view.modes}
      change={view.change}
      path={view.path}
      state={view.progress}
      facts={{ minutes: data.lesson.readingMinutes, examples: view.examples }}
      label={strategy ? "Modos da estratégia" : "Modos da aula"}
    />
  );

  return <ReaderHeader data={data} tools={tools} steps={steps} />;
}

export function Pages({ view }: { view: View }) {
  const { data, path, mode, progress, strategy, change } = view;
  const unlocked = progress.complete && progress.approved;
  const reader = { path, strategy, change };

  return (
    <>
      {mode !== "rapida" && (
        <Fold
          links={view.links}
          minutes={view.minutes}
          flow={flowOf(view)}
          strategy={strategy}
        />
      )}
      <Lesson mode={mode} data={data} progress={progress} reader={reader} />
      {(mode !== "rapida" || unlocked) && (
        <Closing
          data={data}
          path={path}
          mode={mode}
          progress={progress}
          strategy={strategy}
          change={change}
        />
      )}
    </>
  );
}

export function Rail({ view }: { view: View }) {
  const { data, mode, strategy, links } = view;

  return (
    <aside className="detail-rail st-rail" aria-label="Navegação da aula">
      {mode !== "rapida" && (
        <Outline
          links={links}
          minutes={view.minutes}
          flow={flowOf(view)}
          strategy={strategy}
        />
      )}
      <Sequence data={data} strategy={strategy} quick={mode !== "teoria"} />
    </aside>
  );
}

export function exampleCount(data: Reading) {
  const boxes = entries(data, "exemplos").filter(
    (entry) => entry.id !== "exemplo" && entry.title !== "Fontes da aula",
  );

  return availableExamples(data.study).length + boxes.length;
}

function flowOf({ mode, modes, path, progress, change, examples }: View): Flow {
  const { complete, approved, missing } = progress;

  return { mode, modes, path, complete, approved, missing, examples, change };
}
