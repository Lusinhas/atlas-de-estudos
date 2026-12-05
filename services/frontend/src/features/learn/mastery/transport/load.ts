import type { LessonAssessmentDto } from "@atlas/core";
import { useCallback, useEffect, useRef, useState } from "react";
import { assessment, NoAssessment } from "./http";

type Context = "assessment" | "review" | "badge";
type Load = {
  id: string;
  context?: Context;
  plan?: LessonAssessmentDto;
  failed?: boolean;
  absent?: boolean;
  retrying?: boolean;
};

export function useAssessment(id: string, context?: Context) {
  const [load, setLoad] = useState<Load>();
  const active = useRef<AbortController | null>(null);

  const retry = useCallback(() => {
    active.current?.abort();
    const controller = new AbortController();
    active.current = controller;
    setLoad((previous) =>
      previous?.id === id && previous.context === context && previous.failed
        ? { ...previous, retrying: true }
        : undefined,
    );

    assessment(id, controller.signal).then(
      (plan) => {
        if (!controller.signal.aborted) {
          setLoad({ id, context, plan });
        }
      },
      (error) => {
        if (!controller.signal.aborted) {
          setLoad(
            error instanceof NoAssessment
              ? { id, context, absent: true }
              : { id, context, failed: true },
          );
        }
      },
    );
  }, [id, context]);

  useEffect(() => {
    if (context) {
      retry();
    }

    return () => active.current?.abort();
  }, [context, retry]);

  return { ...(load?.id === id && load.context === context ? load : undefined), retry };
}
