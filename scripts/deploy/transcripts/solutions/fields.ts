import { type QuestionSolution, questionSolutionSchema } from "@atlas/core";
import { digest } from "../../runtime";
import type { Reading } from "../catalog/types";

export const columns = {
  title: "title",
  steps: "steps",
  why: "why",
  parts: "parts",
  author: "author",
  kind: "kind",
  sourceProvider: "source_provider",
  sourceUrl: "source_url",
  sourcePage: "source_page",
} satisfies Record<keyof QuestionSolution, string>;

export const fields = Object.entries(columns) as [keyof QuestionSolution, string][];

export function atlas(solution: QuestionSolution) {
  return (
    solution.kind === "editorial" &&
    (solution.author === "Atlas de Estudos" || solution.author === "Atlas")
  );
}

export function validSolution(review: Reading) {
  const patch = review.solution;
  const previous = review.previous?.solution;

  if (
    previous !== undefined &&
    (!patch || !questionSolutionSchema.safeParse(previous).success || !atlas(previous))
  ) {
    return false;
  }

  return (
    patch === undefined ||
    (review.kind === "question" &&
      (patch.before === null ||
        questionSolutionSchema.safeParse(patch.before).success) &&
      questionSolutionSchema.safeParse(patch.original).success &&
      atlas(patch.original) &&
      validArchive(patch) &&
      Boolean(
        patch.original.steps.length ||
          patch.original.parts.length ||
          patch.original.why,
      ))
  );
}

function validArchive(patch: NonNullable<Reading["solution"]>) {
  if (patch.archiveExternal === undefined) {
    return true;
  }

  const body = (s: QuestionSolution) => digest([s.steps, s.parts, s.why]);

  return (
    patch.archiveExternal === true &&
    patch.before?.kind === "externo" &&
    body(patch.before) !== body(patch.original)
  );
}
