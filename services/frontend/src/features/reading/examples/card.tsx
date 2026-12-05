import { Check, Compass } from "lucide-react";
import { useId } from "react";
import type { Example } from "~/features/reading/publication";
import { RichText } from "~/ui/content";
import { Icon } from "~/ui/elements";

export function ExampleCard({ example }: { example: Example }) {
  const answer = useId();
  const source = example.questionId
    ? `/questoes/${example.questionId}`
    : example.sourceUrl;

  return (
    <div className="st-examplebody st-change">
      {example.board && (
        <a
          className="st-btn"
          href={source}
          target={example.questionId ? undefined : "_blank"}
          rel="noreferrer"
        >
          <span className="st-book">
            <Icon name="lesson" size={17} />
          </span>
          <span>
            <small>
              Questão de origem ·{" "}
              {example.questionId ? "Banco de questões" : "PDF da prova"}
            </small>
            {example.board} {example.year} · Questão {example.number}
          </span>
          <span aria-hidden="true">↗</span>
        </a>
      )}
      {example.support && (
        <blockquote>
          <RichText value={example.support} />
        </blockquote>
      )}
      {example.situation && <RichText value={example.situation} />}
      <div className="st-prompt">
        <RichText value={example.prompt} />
      </div>
      {example.method && (
        <aside>
          <h3>
            <Compass size={30} strokeWidth={1.7} aria-hidden="true" />
            {example.board ? "Ponto de partida" : "Por onde começar"}
          </h3>
          <RichText value={example.method} />
        </aside>
      )}
      <details className="st-summary">
        <summary>
          <span>Ver resolução e resposta</span>
          <span>Recolher resolução</span>
          <Icon name="down" size={16} />
        </summary>
        <div className="st-reasoning">
          <ol className="st-steps">
            {example.steps.map((step, index) => (
              <li key={step}>
                <span className="st-step-number" aria-hidden="true">
                  {index + 1}
                </span>
                <RichText value={step} />
              </li>
            ))}
          </ol>
          <section className="st-answer" aria-labelledby={answer}>
            <h3 id={answer}>
              <Check aria-hidden="true" size={17} /> Resposta
            </h3>
            <RichText value={example.answer} />
          </section>
        </div>
      </details>
    </div>
  );
}
