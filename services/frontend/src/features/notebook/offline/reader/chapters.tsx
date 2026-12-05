import type { Fields } from "~/features/notebook/local/database";
import type { Question } from "~/features/notebook/offline/storage";
import { RichText } from "~/ui/content";

export function Chapters({
  study,
  questions,
}: {
  study?: Fields;
  questions: Question[];
}) {
  const examples: Fields[] = Array.isArray(study?.examples) ? study.examples : [];
  return (
    <>
      {!!examples.length && (
        <details>
          <summary>Exemplos resolvidos</summary>
          {examples.map((example) => (
            <article key={String(example.sourceId)}>
              <h3>
                {String(example.board)} · {String(example.year)}
              </h3>
              <RichText value={example.support} />
              <RichText value={example.prompt} />
              <RichText value={example.method} />
              <RichText value={example.steps} />
              <RichText value={example.answer} />
            </article>
          ))}
        </details>
      )}
      <details>
        <summary>Exercícios da aula</summary>
        <ol>
          {questions.map((item) => (
            <li key={item.id}>
              <a href={`#questao-${item.id}`}>
                {item.institution?.shortName} · Questão {item.number}
              </a>
            </li>
          ))}
        </ol>
      </details>
      {!!examples.length && (
        <details>
          <summary>Fontes da aula</summary>
          <ul>
            {examples
              .filter(
                (e) =>
                  typeof e.sourceUrl === "string" && /^https?:\/\//.test(e.sourceUrl),
              )
              .map((e) => (
                <li key={String(e.sourceId)}>
                  <a href={String(e.sourceUrl)}>
                    {String(e.board)} · {String(e.year)} · Questão {String(e.number)}
                  </a>
                </li>
              ))}
          </ul>
        </details>
      )}
    </>
  );
}
