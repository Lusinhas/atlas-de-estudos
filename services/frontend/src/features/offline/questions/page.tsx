import { useState } from "react";
import { saveAttempt } from "~/features/notebook/local";
import { Notice, useTask } from "~/features/notebook/shared";
import {
  Figures,
  type Gallery,
  Material,
  unplaced,
} from "~/features/notebook/shared/figures";
import type { Question } from "~/features/offline";
import { AtlasIcon, PanelSummary, Toast } from "~/ui/elements";

import { Resolution, Support } from "./support";

export function Exercise({ item, images }: { item: Question; images: Gallery }) {
  const [choice, setChoice] = useState("");
  const [result, setResult] = useState("");
  const task = useTask();
  const title = [item.institution?.shortName, item.exam?.year, "· Questão", item.number]
    .filter(Boolean)
    .join(" ");
  const content = [
    item.context,
    item.statement,
    ...item.choices.map((choice) => choice.content),
  ];
  const extraFigures = unplaced(item.assets ?? [], content);
  const correct = choice === item.answer;

  return (
    <article className="nb-paper" id={`questao-${item.id}`}>
      <h3>{title}</h3>
      {Array.isArray(item.context) && item.context.length > 0 && (
        <details className="nb-support disclosure" open>
          <PanelSummary className="press-feedback">
            Material de apoio <AtlasIcon name="down" size={16} />
          </PanelSummary>
          <div className="disclosure-content">
            <div className="nb-supportbody">
              <Support blocks={item.context} images={images} />
            </div>
          </div>
        </details>
      )}
      <Figures assets={extraFigures} images={images} />
      <Material images={images} value={item.statement} />
      <form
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
                onChange={() => {
                  setChoice(option.letter);
                  setResult("");
                }}
              />
              <strong>{option.letter}</strong>
              <Material images={images} value={option.content} />
              {option.asset && <Figures assets={[option.asset]} images={images} />}
            </label>
          ))}
        </fieldset>
        <button type="submit" className="nb-answer" disabled={!choice || task.busy}>
          Registrar resposta
        </button>
      </form>
      <Notice text={result} />
      <Toast {...task.notice} />
      <Resolution item={item} images={images} />
    </article>
  );
}
