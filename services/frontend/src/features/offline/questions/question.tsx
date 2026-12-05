import type { QuestionDetailDto } from "@atlas/core";
import { imagePath } from "../../../application/data/offline/storage";
import { Material } from "../../../ui/material/content/blocks";
import { SupportingMaterial } from "../../../ui/material/documents/support";
import { FigurePreview, QuestionFigureExam } from "../../../ui/material/media/frame";
import { questionStatement } from "../../../ui/material/statements";
import { Explanation } from "../../practice/answer/explanation";
import { AnswerKey } from "../../practice/answer/key";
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
  const assets = localAssets(lesson, [
    ...item.assets,
    ...item.choices.flatMap((choice) => choice.asset ?? []),
  ]);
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
          {item.choices.map((choice) => (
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
                <Material blocks={choice.content} assets={assets} />
                {choice.asset && (
                  <img
                    src={imagePath(lesson, choice.asset.id)}
                    alt={choice.asset.alt}
                  />
                )}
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
