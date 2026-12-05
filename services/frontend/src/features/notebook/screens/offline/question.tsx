import { useState } from "react";
import { saveAttempt } from "~/features/notebook/local";
import type { Question } from "~/features/notebook/offline";
import { Notice, useTask } from "~/features/notebook/screens/shared";
import { Figures } from "~/features/notebook/screens/shared/figures";
import { RichText } from "~/ui/content";

export function Exercise({
  item,
  images,
}: {
  item: Question;
  images: Map<string, string>;
}) {
  const [choice, setChoice] = useState("");
  const task = useTask();
  const title = [item.institution?.shortName, item.exam?.year, "· Questão", item.number]
    .filter(Boolean)
    .join(" ");
  const correct = choice === item.answer;

  return (
    <article className="panel" id={`questao-${item.id}`}>
      <h3>{title}</h3>
      {item.context && (
        <details open>
          <summary>Material de apoio</summary>
          <RichText value={item.context} />
        </details>
      )}
      <Figures assets={item.assets ?? []} images={images} />
      <RichText value={item.statement} />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void task.run(
            async () => {
              await saveAttempt({
                questionId: item.id,
                choice,
                correct,
                title,
                subject: item.subject?.name,
                subjectSlug: item.subject?.slug,
              });
            },
            correct
              ? "Resposta correta."
              : `Resposta incorreta. Gabarito: ${item.answer}`,
          );
        }}
      >
        <fieldset>
          <legend>Escolha uma alternativa</legend>
          {item.choices.map((option) => (
            <label className="nb-option" key={option.letter}>
              <input
                type="radio"
                name={item.id}
                required
                value={option.letter}
                checked={choice === option.letter}
                onChange={() => setChoice(option.letter)}
              />
              <strong>{option.letter}</strong>
              <RichText value={option.content} />
            </label>
          ))}
        </fieldset>
        <button
          type="submit"
          className="button primary"
          disabled={!choice || task.busy}
        >
          Registrar resposta
        </button>
      </form>
      <Notice text={task.message} />
      <details className="nb-fold">
        <summary>Conferir resolução</summary>
        <p>Gabarito: {item.answer}</p>
        <RichText value={item.solution?.steps} />
        <RichText value={item.solution?.parts} />
        <RichText value={item.solution?.why} />
      </details>
    </article>
  );
}
