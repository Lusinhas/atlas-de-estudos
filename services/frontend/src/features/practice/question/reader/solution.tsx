import { useState } from "react";
import type { Question } from "~/features/practice/data";
import { answerKey, propositions } from "~/features/practice/question/answer/grading";
import { Outside } from "~/features/practice/ui";
import { Reading } from "~/features/practice/ui/layout/blocks";

export function Guidance({ q }: { q: Question }) {
  const [shown, reveal] = useState(0);
  const [expanded, expand] = useState(false);
  const hints = q.hints ?? [];

  return (
    <>
      {hints.length > 0 && (
        <section className="pr-card pr-pad">
          <h2>Pistas</h2>
          <ol>
            {hints.slice(0, shown).map((hint) => (
              <li key={hint}>{hint}</li>
            ))}
          </ol>
          {shown < hints.length && (
            <button
              type="button"
              className="pr-button"
              onClick={() => reveal((n) => n + 1)}
            >
              {shown ? "Revelar próxima pista" : "Revelar primeira pista"}
            </button>
          )}
        </section>
      )}
      {(q.solution || q.hasSolution) && (
        <section aria-label="Resolução do Atlas">
          <details
            className="pr-card pr-solution"
            onToggle={(event) => expand(event.currentTarget.open)}
          >
            <summary>
              <h2>Resolução do Atlas</h2>
              {expanded ? "Recolher resolução" : "Conferir resolução"}
            </summary>
            <Solution q={q} />
          </details>
        </section>
      )}
    </>
  );
}

function Solution({ q }: { q: Question }) {
  const answer = answerKey(q);
  const key = propositions(q).length
    ? answer
    : q.choices?.length && answer
      ? `Alternativa ${answer}`
      : undefined;
  const source = q.metadata?.solutionReading;
  const provider =
    q.solution?.sourceProvider ?? source?.provider ?? "Consultar documento";
  const page = q.solution?.sourcePage ?? source?.page;
  const label = page ? `${provider} · p. ${page}` : provider;

  return (
    <article aria-label="Resolução" className="pr-pad">
      {key && (
        <p>
          Gabarito <strong>{key}</strong>
        </p>
      )}
      <h3>{q.solution?.title ?? "Como resolver"}</h3>
      <Reading blocks={q.solution?.steps} />
      {q.solution?.parts?.map((part) => (
        <div key={part.label ?? JSON.stringify(part)}>
          <strong>{part.label}</strong>
          <Reading blocks={part.blocks ?? part.steps} />
        </div>
      ))}
      {q.solution?.why && <p>{q.solution.why}</p>}
      <Outside
        href={q.solution?.sourceUrl ?? source?.url}
        label={`Fonte da resolução: ${label} (abre em nova aba)`}
      >
        Fonte da resolução <strong>{label}</strong>
      </Outside>
    </article>
  );
}
