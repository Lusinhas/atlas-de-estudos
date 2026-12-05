import { useState } from "react";
import type { Example, Reading } from "~/features/study/reader/publication";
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
  const choices = [...(study.examples ?? []), ...(study.bankExamples ?? [])].filter(
    (entry) => entry.prompt && entry.answer && entry.steps,
  );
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
            <Icon name="lesson" />
            <h2>Exemplo adaptado de vestibular</h2>
            {choices.length > 1 && (
              <button type="button" className="st-btn" onClick={draw}>
                Sortear outro exemplo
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

function ExampleCard({ example }: { example: Example }) {
  const source = example.questionId
    ? `/questoes/${example.questionId}`
    : example.sourceUrl;
  return (
    <div className="st-examplebody">
      {example.board && (
        <a
          className="st-btn"
          href={source}
          target={example.questionId ? undefined : "_blank"}
          rel="noreferrer"
        >
          <span>
            <small>
              Questão de origem ·{" "}
              {example.questionId ? "Banco de questões" : "PDF da prova"}
            </small>
            {example.board} {example.year} · Questão {example.number}
          </span>
            ↗
        </a>
      )}
      {example.support && (
        <blockquote>
          <RichText value={example.support} />
        </blockquote>
      )}
      <RichText value={example.situation} />
      <div className="st-prompt">
        <RichText value={example.prompt} />
      </div>
      {example.method && (
        <aside>
          <h3>Ponto de partida</h3>
          <RichText value={example.method} />
        </aside>
      )}
      <details className="st-summary">
        <summary>Ver resolução e resposta</summary>
        <RichText value={[{ type: "list", items: example.steps, ordered: true }]} />
        <RichText value={example.answer} />
      </details>
    </div>
  );
}
