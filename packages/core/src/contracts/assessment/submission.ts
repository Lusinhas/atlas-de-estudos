import { z } from "zod";
import { distinctItems, itemCount, itemId, letter, version } from "./fields";

const response = z.strictObject({ id: itemId, choice: letter });

export const assessmentSubmissionDtoSchema = z.strictObject({
  version,
  answers: response.array().length(itemCount).refine(distinctItems),
});

export type AssessmentSubmissionDto = z.infer<typeof assessmentSubmissionDtoSchema>;
