import { useState } from "react";
import { saveAttempt } from "~/features/notebook/local";
import { Notice, useTask } from "~/features/notebook/shared";
import type { Question } from "~/features/offline";
import { Figures, type Gallery, Material } from "~/features/offline/reader/figures";
import { Toast } from "~/ui/elements";
import { useSession } from "~/ui/session";

type Props = { item: Question; images: Gallery; title: string };

export function Answer({ item, images, title }: Props) {
  const [choice, setChoice] = useState("");
  const [result, setResult] = useState("");
  const task = useTask();
  const guest = useSession() === "none";
  const correct = choice === item.answer;
  const mark = (letter: string) =>
    !result
      ? undefined
      : letter === item.answer
        ? "right"
        : letter === choice && "wrong";

  return (
    <>
      <form
        className="nb-answer"
        onSubmit={(e) => {
          e.preventDefault();
          void task.run(async () => {
            await saveAttempt({
              questionId: item.id,
              choice,
              correct,
              title,
              subject: item.subject?.name,
              subjectSlug: item.subject?.slug,
            });
            setResult(
              correct
                ? "Resposta correta."
                : `Resposta incorreta. Gabarito: ${item.answer}`,
            );
          });
        }}
      >
        <fieldset className="nb-choices">
          <legend className="label">Escolha uma alternativa</legend>
          {item.choices.map((option) => (
            <label
              className="nb-option"
              key={option.letter}
              data-mark={mark(option.letter) || undefined}
            >
              <input
                type="radio"
                name={item.id}
                required
                value={option.letter}
                checked={choice === option.letter}
                onChange={() => {
                  setChoice(option.letter);
                  setResult("");
                }}
              />
              <span className="nb-letter">{option.letter}</span>
              <span className="nb-option-text">
                <Material images={images} value={option.content} />
                {option.asset && <Figures assets={[option.asset]} images={images} />}
              </span>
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
        {guest && (
          <p className="nb-guest-note">Entre para guardar seu progresso no caderno.</p>
        )}
      </form>
      <Notice text={result} tone={correct ? "success" : "danger"} />
      <Toast {...task.notice} />
    </>
  );
}
