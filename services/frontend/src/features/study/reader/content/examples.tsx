import { Shuffle } from "lucide-react";
import { useState } from "react";
import { availableExamples, ExampleCard } from "~/features/study/reader/examples";
import type { Reading } from "~/features/study/reader/publication";
import { RichText } from "~/ui/content";
import { Icon } from "~/ui/elements";
import { partition } from "./chapters";
import { Guided } from "./models";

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

  const chapters = partition(lesson.content ?? []).examples;

  return (
    <>
      {choices[index] && (
        <section id="exemplo" className="st-example st-box">
          <header>
            <h2>
              <Icon name="lesson" size={30} />
              Exemplo adaptado de vestibular
            </h2>
            {choices.length > 1 && (
              <button type="button" className="st-btn" onClick={draw}>
                <Shuffle size={16} aria-hidden="true" /> Sortear outro exemplo
              </button>
            )}
          </header>
          <ExampleCard key={index} example={choices[index]} />
        </section>
      )}
      {study.guided && <Guided model={study.guided} />}
      {study.formulaGuide?.example && (
        <section id="exemplo-formula" className="st-example st-box">
          <header>
            <h2>Aplicando a fórmula</h2>
          </header>
          <ExampleCard example={study.formulaGuide.example} />
        </section>
      )}
      {chapters.map((c) => (
        <section id={c.id} key={c.id} className="st-paper">
          <h2>{c.title}</h2>
          <RichText value={c.blocks} />
        </section>
      ))}
    </>
  );
}
