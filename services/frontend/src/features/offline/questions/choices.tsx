import { useState } from "react";
import { saveAttempt } from "~/features/notebook/local";
import { Notice, useTask } from "~/features/notebook/shared";
import type { Question } from "~/features/offline";
import { Figures, type Gallery, Material } from "~/features/offline/reader/figures";
import { Toast } from "~/ui/elements";
import { gradeOf, Option, OptionSet } from "~/ui/question";
import { useSession } from "~/ui/session";

type Props = { item: Question; images: Gallery; title: string };

export function Answer({ item, images, title }: Props) {
  const [choice, setChoice] = useState("");
  const [result, setResult] = useState("");
  const task = useTask();
  const guest = useSession() === "none";
  const correct = choice === item.answer;
  const marking = result ? { keys: [item.answer], chosen: choice, correct } : {};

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
        <OptionSet legend="Escolha uma alternativa" shown>
          {item.choices.map((option) => (
            <Option
              key={option.letter}
              letter={option.letter}
              name={item.id}
              required
              checked={choice === option.letter}
              grade={gradeOf(option.letter, marking)}
              choose={() => {
                setChoice(option.letter);
                setResult("");
              }}
            >
              <Material images={images} value={option.content} />
              {option.asset && <Figures assets={[option.asset]} images={images} />}
            </Option>
          ))}
        </OptionSet>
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
