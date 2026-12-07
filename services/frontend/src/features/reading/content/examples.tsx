import { useState } from "react";
import {
  availableExamples,
  ExampleCard,
  examplePages,
  Opening,
  WorkedChapter,
  workedPages,
} from "~/features/reading/examples";
import { Guided } from "~/features/reading/pilots/guided";
import type { Reading } from "~/features/reading/publication";
import { Icon } from "~/ui/elements";
import { partition } from "./chapters";

interface Props {
  data: {
    study: Reading["study"];
    lesson: Pick<Reading["lesson"], "content">;
  };
}

export function Examples({ data }: Props) {
  const { study, lesson } = data;
  const choices = availableExamples(study);
  const [order, setOrder] = useState<number[]>([]);
  const index = order.at(-1) ?? 0;

  function draw() {
    const seen = order.length ? order : [0];
    let pool = choices.map((_, i) => i).filter((i) => !seen.includes(i));
    const nextCycle = !pool.length;

    if (nextCycle) {
      pool = choices.map((_, i) => i).filter((i) => i !== index);
    }

    const chosen = pool[Math.floor(Math.random() * pool.length)] ?? 0;
    setOrder(nextCycle ? [chosen] : [...seen, chosen]);
  }

  const { opening, chapters } = examplePages(partition(lesson.content ?? []).examples);

  return (
    <>
      {choices[index] && (
        <section id="exemplo" className="window st-example">
          <header className="st-head">
            <h2>
              <Icon name="lesson" size={16} />
              Exemplo adaptado de vestibular
            </h2>
            {choices.length > 1 && (
              <button type="button" className="button small" onClick={draw}>
                <Icon name="shuffle" size={16} /> Sortear outro exemplo
              </button>
            )}
          </header>
          <ExampleCard
            key={index}
            example={choices[index]}
            changed={order.length > 0}
          />
        </section>
      )}
      {opening && <Opening {...opening} />}
      {study.guided && <Guided model={study.guided} />}
      {workedPages(chapters, study.formulaGuide).map((entry) =>
        entry.formula ? (
          <section
            key={entry.id}
            id={entry.id}
            className="window st-example st-formula-example"
          >
            <header id="exemplo-formula" className="st-head">
              <h2 id={entry.sourceAnchor}>
                <Icon name="lesson" size={16} />
                {entry.title}
              </h2>
            </header>
            <ExampleCard example={entry.formula} formula />
          </section>
        ) : (
          entry.chapter && <WorkedChapter key={entry.id} chapter={entry.chapter} />
        ),
      )}
    </>
  );
}
