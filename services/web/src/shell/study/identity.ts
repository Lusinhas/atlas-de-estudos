import type { LessonDetailDto } from "@atlas/core";
import type { UIMatch } from "react-router";

export function currentReading(matches: UIMatch[]) {
  const route = matches.at(-1);

  if (route?.id !== "learn-lesson" && route?.id !== "learn-strategy") {
    return null;
  }

  const detail = route.loaderData as LessonDetailDto | undefined;
  const id = detail?.lesson?.id;
  const course = detail?.lesson?.course?.slug;

  return id && course ? { id, course } : null;
}
