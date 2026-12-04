import type { QuestionDetailDto } from "@atlas/core";

import { AnswerKey, Explanation, SolutionSource } from "../answer";

type Correction = Pick<QuestionDetailDto, "kind" | "answer" | "assets" | "solution"> &
  Partial<Pick<QuestionDetailDto, "metadata" | "choices" | "statement">>;

export function Commentary({ item }: { item: Correction }) {
  const { assets, solution } = item;

  return (
    <article className="solutionBody" aria-label="Resolução">
      <AnswerKey item={item} />
      {solution ? (
        <>
          <Explanation solution={solution} assets={assets} />
          <SolutionSource solution={solution} />
        </>
      ) : (
        <p>A resolução comentada ainda não foi publicada.</p>
      )}
    </article>
  );
}
