import {
  type AssessmentSubmissionDto,
  assessmentResultDtoSchema,
  assessmentSubmissionDtoSchema,
  lessonAssessmentDtoSchema,
} from "@atlas/core";
import { StudyFailure, studyRequest } from "../../shared";

export async function instrument(id: string, signal?: AbortSignal) {
  const raw = await studyRequest(`afericoes/${encodeURIComponent(id)}`, signal).catch(
    (error: unknown) => {
      if (
        error instanceof StudyFailure &&
        ((error.status === 404 && error.code === "NO_ASSESSMENT") ||
          (error.status === 409 && error.code === "ASSESSMENT_CHANGED"))
      ) {
        return undefined;
      }

      throw error;
    },
  );

  if (raw === undefined) {
    return null;
  }

  const plan = lessonAssessmentDtoSchema.parse(raw);

  if (plan.lessonId !== id) {
    throw new Error("A aferição pertence a outra aula.");
  }

  return plan;
}

export async function submit(
  lessonId: string,
  version: string,
  ids: string[],
  answers: AssessmentSubmissionDto,
  signal?: AbortSignal,
) {
  const payload = assessmentSubmissionDtoSchema.parse(answers);

  if (
    payload.version !== version ||
    payload.answers.some(({ id }) => !ids.includes(id))
  ) {
    throw new Error("As questões do treino mudaram.");
  }

  const raw = await studyRequest(
    `afericoes/${encodeURIComponent(lessonId)}`,
    signal,
    payload,
  );
  const result = assessmentResultDtoSchema.parse(raw);

  if (
    result.lessonId !== lessonId ||
    result.version !== version ||
    result.items.some(({ id }) => !ids.includes(id))
  ) {
    throw new Error("A correção não corresponde ao treino.");
  }

  return result;
}
