import { answerKey, propositions } from "~/features/questions/answer/grading";
import type { Question } from "~/features/questions/reader";
import { AtlasIcon, Icon } from "~/ui/elements";
import { Outside } from "~/ui/practice";
import { Reading } from "~/ui/practice/layout/blocks";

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
            {total && <span>{`${terms} = `}</span>}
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
          <i>
            <AtlasIcon name="exam" size={18} />
          </i>
          <span>
            <small>Fonte da resolução</small>
            <strong>{label}</strong>
          </span>
          <AtlasIcon name="arrow" size={16} />
        </Outside>
      </footer>
    </article>
  );
}
