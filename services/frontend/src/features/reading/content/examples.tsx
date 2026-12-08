import { useState } from "react";
import { Box } from "~/features/reading/boxes";
import {
  availableExamples,
  ExampleCard,
  examplePages,
  Opening,
  Origin,
  WorkedChapter,
  workedPages,
} from "~/features/reading/examples";
import { Guided } from "~/features/reading/pilots/guided";
import type { Example, Reading } from "~/features/reading/publication";
import { Icon } from "~/ui/elements";
import { partition } from "./chapters";

interface Props {
  data: {
    study: Reading["study"];
    lesson: Pick<Reading["lesson"], "content">;
  };
}

type Page = ReturnType<typeof workedPages>[number];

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
  const [order, setOrder] = useState<number[]>([]);
  const index = order.at(-1) ?? 0;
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
      id="exemplo"
      title="Exemplo adaptado de vestibular"
      icon="lesson"
      className="st-example"
      aside={shuffle}
      sub={<Origin example={example} />}
      bare
    >
      <ExampleCard key={index} example={example} changed={order.length > 0} />
    </Box>
  );
}

function Formula({ page, example }: { page: Page; example: Example }) {
  return (
    <Box
      id={page.id}
      title={page.title}
      icon="lesson"
      className="st-example"
      sub={<Origin example={example} />}
      bare
    >
      <span id="exemplo-formula" className="st-anchor" />
      {page.sourceAnchor && <span id={page.sourceAnchor} className="st-anchor" />}
      <ExampleCard example={example} formula />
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
