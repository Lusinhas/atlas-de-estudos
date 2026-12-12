import { useState } from "react";
import { Guided } from "~/features/labs/pilots/guided";
import { Box, useFlat } from "~/features/lesson/boxes";
import {
  availableExamples,
  ExampleCard,
  examplePages,
  Formula,
  Opening,
  Origin,
  WorkedChapter,
  workedPages,
} from "~/features/lesson/examples";
import type { Example, Reading } from "~/features/lesson/publication";
import { Icon } from "~/ui/elements";
import { useAnimatedSize } from "~/ui/motion";
import { partition } from "./chapters";

interface Props {
  data: {
    study: Reading["study"];
    lesson: Pick<Reading["lesson"], "content">;
  };
}

export function Examples({ data }: Props) {
  const { study, lesson } = data;
  const { opening, chapters } = examplePages(partition(lesson.content ?? []).examples);

  return (
    <>
      <Featured choices={availableExamples(study)} />
      {opening && <Opening {...opening} />}
      {study.guided && <Guided model={study.guided} />}
      {workedPages(chapters, study.formulaGuide).map((page) =>
        page.formula ? (
          <Formula key={page.id} page={page} example={page.formula} />
        ) : (
          page.chapter && <WorkedChapter key={page.id} chapter={page.chapter} />
        ),
      )}
    </>
  );
}

function Featured({ choices }: { choices: Example[] }) {
  const flat = useFlat();
  const [order, setOrder] = useState<number[]>([]);
  const index = order.at(-1) ?? 0;
  const box = useAnimatedSize<HTMLElement>(index);
  const example = choices[index];
  const draw = () => setOrder(drawn(order, index, choices.length));
  const shuffle = choices.length > 1 && (
    <button type="button" className="button small" onClick={draw}>
      <Icon name="shuffle" size={16} />
      Sortear outro exemplo
    </button>
  );

  if (!example) {
    return null;
  }

  return (
    <Box
      ref={box}
      id="exemplo"
      icon={flat ? undefined : "lesson"}
      title={
        <>
          <span className="st-example-mark">Exemplo</span> adaptado de vestibular
        </>
      }
      className="st-example"
      aside={shuffle}
      sub={<Origin example={example} />}
      bare
    >
      <ExampleCard key={index} example={example} changed={order.length > 0} />
    </Box>
  );
}

function drawn(order: number[], index: number, total: number) {
  const seen = order.length ? order : [0];
  const all = Array.from({ length: total }, (_, i) => i);
  let pool = all.filter((i) => !seen.includes(i));
  const cycle = !pool.length;

  if (cycle) {
    pool = all.filter((i) => i !== index);
  }

  const chosen = pool[Math.floor(Math.random() * pool.length)] ?? 0;

  return cycle ? [chosen] : [...seen, chosen];
}
