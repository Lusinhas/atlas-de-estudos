import type { QuestionDetailDto } from "@atlas/core";
import { imagePath } from "../../data/offline/storage";
import { Explanation } from "../../pages/practice/answer/explanation";
import { AnswerKey } from "../../pages/practice/answer/key";
import { Material } from "../../ui/material/content/blocks";
import { SupportingMaterial } from "../../ui/material/documents/support";
import { Choice } from "../../ui/material/enumeration/choice";
import { FigurePreview, QuestionFigureExam } from "../../ui/material/media/frame";
import { questionStatement } from "../../ui/material/statements";
import { localAssets } from "../material/assets";
import { useAnswer } from "./response";

export function Question({
  item,
  lesson,
}: {
  item: QuestionDetailDto;
  lesson: string;
}) {
  const title =
    item.exam.institution.shortName +
    " " +
    item.exam.year +
    " · Questão " +
    item.number;
  const choices = item.choices.map((choice) => ({
    ...choice,
    asset: choice.asset && {
      ...choice.asset,
      url: imagePath(lesson, choice.asset.id),
    },
  }));
  const assets = [
    ...localAssets(lesson, item.assets),
    ...choices.flatMap((choice) => choice.asset ?? []),
  ];
  const state = useAnswer(item, title);
  const solution = item.solution;

  return (
    <QuestionFigureExam value={item.exam}>
      <article className="exercise" id={`questao-${item.id}`}>
        <h3>{title}</h3>
        {item.context && <SupportingMaterial blocks={item.context} assets={assets} />}
        <div className="promptSubitems">
          <FigurePreview value>
            <Material blocks={questionStatement(item)} assets={assets} support />
          </FigurePreview>
        </div>
        <fieldset disabled={!state.ready || state.saving}>
          <legend>Escolha uma alternativa</legend>
          {choices.map((choice) => (
            <label key={choice.id}>
              <input
                type="radio"
                name={item.id}
                value={choice.letter}
                checked={state.choice === choice.letter}
                onChange={() => state.choose(choice.letter)}
              />
              <span>
                <strong>{choice.letter}</strong>
                <Choice choice={choice} assets={assets} />
              </span>
            </label>
          ))}
        </fieldset>
        <button
          type="button"
          disabled={!state.ready || state.saving || !state.choice}
          onClick={() => void state.submit()}
        >
          Registrar resposta
        </button>
        <p role="status">
          <span key={state.message}>{state.message}</span>
        </p>
        <details>
          <summary>Conferir resolução</summary>
          <div className="foldBody">
            <AnswerKey item={item} />
            {solution && (
              <>
                <Explanation solution={solution} assets={assets} />
                {solution.sourceProvider && <p>Fonte · {solution.sourceProvider}</p>}
              </>
            )}
          </div>
        </details>
      </article>
    </QuestionFigureExam>
  );
}
