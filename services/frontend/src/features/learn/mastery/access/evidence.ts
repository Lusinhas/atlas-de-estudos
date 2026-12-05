import {
  type AssessmentResultDto,
  assessmentResultDtoSchema,
  type LessonAssessmentDto,
} from "@atlas/core";
import {
  EntryConflict,
  type NotebookEntry,
  readRevision,
  writeEntry,
} from "@atlas/notebook";

import { object } from "@/application/data/notebook/records";

export function masteryId(id: string) {
  return `mastery:${id}`;
}

export function proof(id: string, entry?: NotebookEntry) {
  const parsed = assessmentResultDtoSchema.safeParse(object(entry?.value).assessment);

  return parsed.success && parsed.data.lessonId === id && parsed.data.passed
    ? parsed.data
    : undefined;
}

export function matches(plan?: LessonAssessmentDto, result?: AssessmentResultDto) {
  return Boolean(
    plan &&
      result?.passed &&
      plan.lessonId === result.lessonId &&
      plan.version === result.version &&
      plan.items.every((item) => result.items.some((answer) => item.id === answer.id)),
  );
}

export async function receipt(id: string) {
  const snapshot = await readRevision("setting", masteryId(id));

  return snapshot.token;
}

export async function retain(
  result: AssessmentResultDto,
  title: string,
  href: string,
  token: string,
) {
  if (!result.passed) {
    return;
  }

  const items = result.items.map(({ id, correct, answer }) => ({
    id,
    correct,
    answer,
  }));

  try {
    await writeEntry(
      {
        collection: "setting",
        recordId: masteryId(result.lessonId),
        value: {
          title: `Verificação · ${title}`,
          href,
          assessment: { ...result, items },
        },
      },
      token,
    );
  } catch (error) {
    if (error instanceof EntryConflict) {
      const current = proof(result.lessonId, error.current.entry);

      if (
        current &&
        current.version === result.version &&
        current.items.every((item) => result.items.some(({ id }) => id === item.id))
      ) {
        return;
      }
    }

    throw error;
  }
}
