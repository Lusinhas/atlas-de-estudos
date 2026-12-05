import { useState } from "react";
import type { Question } from "../../data";
import { Outside } from "../../ui";
import { Reading } from "../../ui/layout/blocks";

export function Guidance({ q }: { q: Question }) {
  const [shown, reveal] = useState(0);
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
          <details className="pr-card pr-solution">
            <summary>
              <h2>Resolução do Atlas</h2>
              Conferir resolução
            </summary>
            <div className="pr-pad">
              {q.solution?.title && <h3>{q.solution.title}</h3>}
              <Reading blocks={q.solution?.steps} />
              {q.solution?.parts?.map((part) => (
                <div key={part.label ?? JSON.stringify(part)}>
                  <strong>{part.label}</strong>
                  <Reading blocks={part.blocks ?? part.steps} />
                </div>
              ))}
              {q.solution?.why && <p>{q.solution.why}</p>}
              <Outside href={q.solution?.sourceUrl ?? q.metadata?.solutionReading?.url}>
                Consultar fonte da resolução
              </Outside>
            </div>
          </details>
        </section>
      )}
    </>
  );
}
