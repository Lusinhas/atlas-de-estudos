import type { AssessmentResultDto, LessonAssessmentDto } from "@atlas/core";
import { useEffect, useRef, useState } from "react";
import { receipt, retain } from "../access";
import { assess, VersionChanged } from "../transport";

export function useSubmission(plan: LessonAssessmentDto, title: string, href: string) {
  const [result, setResult] = useState<AssessmentResultDto>();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<"network" | "version" | "save">();
  const token = useRef<string | undefined>(undefined);
  const current = useRef<AbortController | null>(null);

  useEffect(() => () => current.current?.abort(), []);

  async function submit(picks: Record<string, string>) {
    if (current.current || plan.items.some(({ id }) => !picks[id])) {
      return;
    }

    const request = new AbortController();
    current.current = request;
    setFailed(undefined);
    setBusy(true);

    try {
      token.current ??= await receipt(plan.lessonId);
      request.signal.throwIfAborted();

      const answers = plan.items.map(({ id }) => ({ id, choice: picks[id] ?? "" }));
      const grade = result ?? (await assess(plan, answers, request.signal));
      request.signal.throwIfAborted();
      setResult(grade);

      if (grade.passed) {
        try {
          await retain(grade, title, href, token.current);
        } catch {
          if (!request.signal.aborted) {
            setFailed("save");
          }
        }
      }
    } catch (error) {
      if (!request.signal.aborted) {
        setFailed(error instanceof VersionChanged ? "version" : "network");
      }
    } finally {
      if (!request.signal.aborted) {
        current.current = null;
        setBusy(false);
      }
    }
  }

  return { result, busy, failed, submit };
}
