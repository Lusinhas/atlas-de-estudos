import { matches, useLessonProgress } from "../access";
import { useAssessment } from "../transport";

export function useMastery(id: string, slug: string, mode: string) {
  const progress = useLessonProgress(id, slug);
  const context =
    mode === "exercicios"
      ? "assessment"
      : mode === "rapida"
        ? "review"
        : progress.result && "badge";
  const lookup = useAssessment(id, context || undefined);
  const verified = matches(lookup.plan, progress.result);
  const checked =
    progress.status === "ready" &&
    (!progress.result || Boolean(lookup.plan) || Boolean(lookup.absent));
  const error =
    progress.status === "error" || Boolean(progress.result && lookup.failed);
  const allowed = checked && progress.completed && verified;

  function retry() {
    if (progress.status === "error") {
      progress.retry();
    }

    if (lookup.failed) {
      lookup.retry();
    }
  }

  return { allowed, checked, verified, error, retry, progress, lookup };
}

export type Mastery = ReturnType<typeof useMastery>;
