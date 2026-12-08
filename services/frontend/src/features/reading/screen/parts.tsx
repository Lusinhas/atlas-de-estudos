import { useMemo } from "react";
import { Closing } from "~/features/reading/completion";
import { type Entry, entries, Outline } from "~/features/reading/contents";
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
}

interface HeadProps {
  view: View;
  size: number;
  resize: (size: number) => void;
}

export function Head({ view, size, resize }: HeadProps) {
  const { data, mode, strategy } = view;
  const count = useMemo(() => examples(data), [data]);
  const tools = (
    <Tools
      lesson={data.lesson.id}
      links={view.links}
      reading={mode !== "rapida"}
      strategy={strategy}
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
      facts={{ minutes: data.lesson.readingMinutes, examples: count }}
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
      {mode !== "rapida" && <Outline links={links} strategy={strategy} />}
      <Sequence data={data} strategy={strategy} quick={mode !== "teoria"} />
    </aside>
  );
}

function examples(data: Reading) {
  const boxes = entries(data, "exemplos").filter(
    (entry) => entry.id !== "exemplo" && entry.title !== "Fontes da aula",
  );

  return availableExamples(data.study).length + boxes.length;
}
