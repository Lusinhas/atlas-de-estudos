import {
  assessmentResultDtoSchema,
  assessmentSubmissionDtoSchema,
  type LessonAssessmentDto,
  lessonAssessmentDtoSchema,
} from "@atlas/core";
import { route } from "@/application/data/navigation/paths";

export async function assessment(id: string, signal: AbortSignal) {
  const response = await fetch(route("api", "assessments", id), {
    headers: { Accept: "application/json" },
    signal,
  });

  if (response.status === 404) {
    const issue = (await response.json().catch(() => undefined)) as
      | { error?: { code?: unknown } }
      | undefined;

    if (issue?.error?.code === "NO_ASSESSMENT") {
      throw new NoAssessment();
    }
  }

  const data = lessonAssessmentDtoSchema.parse(await body(response));

  if (data.lessonId !== id) {
    throw new Error("A verificação recebida pertence a outra aula.");
  }

  return data;
}

export async function assess(
  plan: LessonAssessmentDto,
  answers: { id: string; choice: string }[],
  signal: AbortSignal,
) {
  const response = await fetch(route("api", "assessments", plan.lessonId), {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify(
      assessmentSubmissionDtoSchema.parse({ version: plan.version, answers }),
    ),
    signal,
  });
  const result = assessmentResultDtoSchema.parse(await body(response));
  const ids = new Set(plan.items.map((item) => item.id));

  if (
    result.lessonId !== plan.lessonId ||
    result.version !== plan.version ||
    result.items.some((item) => !ids.has(item.id))
  ) {
    throw new Error("A correção recebida não corresponde a esta verificação.");
  }

  return result;
}

async function body(response: Response): Promise<unknown> {
  if (response.status === 409) {
    throw new VersionChanged();
  }

  if (!response.ok) {
    throw new Error("Não foi possível acessar a verificação.");
  }

  return response.json();
}

export class VersionChanged extends Error {}

export class NoAssessment extends Error {}
