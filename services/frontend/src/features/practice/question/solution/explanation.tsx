import { answerKey, propositions } from "~/features/practice/question/answer/grading";
import type { Question } from "~/features/practice/question/reader";
import { Outside } from "~/features/practice/ui";
import { Reading } from "~/features/practice/ui/layout/blocks";
import { Icon } from "~/ui/elements";

export function Solution({ q }: { q: Question }) {
  const answer = answerKey(q);
  const key = propositions(q).length
    ? answer
    : q.choices?.length && answer
      ? `Alternativa ${answer}`
      : undefined;
  const [terms, total] = key?.split(" = ") ?? [];
  const source = q.metadata?.solutionReading;
  const provider =
    q.solution?.sourceProvider ?? source?.provider ?? "Consultar documento";
  const page = q.solution?.sourcePage ?? source?.page;
  const label = page ? `${provider} · p. ${page}` : provider;

  return (
    <article aria-label="Resolução" className="pr-explanation">
      {key && (
        <div className="pr-key">
          <span>
            <Icon name="check" size={19} />
            Gabarito
          </span>
          <span>
            {total && `${terms} = `}
            <b>{total ?? key}</b>
          </span>
        </div>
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
      <footer>
        <Outside
          href={q.solution?.sourceUrl ?? source?.url}
          label={`Fonte da resolução: ${label} (abre em nova aba)`}
        >
          <Icon name="exam" size={21} />
          <span>
            <small>Fonte da resolução</small>
            <strong>{label}</strong>
          </span>
          <Icon name="arrow" size={15} />
        </Outside>
      </footer>
    </article>
  );
}
