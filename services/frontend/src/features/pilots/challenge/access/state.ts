import type { SurpriseChallenge } from "@atlas/notebook";
import { useCallback, useEffect, useRef, useState } from "react";
import { useReadingJourney } from "@/ui/shell/study";
import { CourseWatch } from "./watch";

export interface Status {
  phase: "checking" | "ready" | "error";
  challenge: SurpriseChallenge | null;
}
export const initial: Status = { phase: "checking", challenge: null };

export function useCourseAccess(course: string, lessonId?: string) {
  const [status, publish] = useState<Status>(initial);
  const current = useRef<CourseWatch | null>(null);
  const journey = useReadingJourney();

  useEffect(() => {
    const watch = new CourseWatch(course, publish);
    current.current = watch;

    return watch.start(() => journey?.take(course, lessonId));
  }, [course, lessonId, journey]);

  const retry = useCallback(() => current.current?.retry(), []);

  return { ...status, retry };
}
