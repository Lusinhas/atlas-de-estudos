import { assessmentResultDtoSchema } from "@atlas/core";
import { object } from "../../shared";
import type { SurpriseChallenge } from "./gate";

export function proofKey(id: string) {
  return `surprise-proof:${id}`;
}

export function releaseAt(value: unknown, course: string, active: SurpriseChallenge) {
  const saved = object(value);

  if (
    saved.course !== course ||
    typeof saved.cooldownUntil !== "number" ||
    !Number.isFinite(saved.cooldownUntil)
  ) {
    return null;
  }

  const result = assessmentResultDtoSchema.safeParse(saved);

  if (
    !result.success ||
    !result.data.passed ||
    result.data.lessonId !== active.lessonId ||
    result.data.version !== active.version ||
    !result.data.items.every(({ id }) => active.itemIds.includes(id))
  ) {
    return null;
  }

  return saved.cooldownUntil;
}
