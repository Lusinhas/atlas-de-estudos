import type { Lesson } from "~/features/reading/publication";
import { kinds } from "~/features/study/course";
import { Line } from "~/features/study/layout";
import { lessonLink } from "~/features/study/routing";

export function Listing({ lesson, number }: { lesson: Lesson; number: number }) {
  const minutes = lesson.readingMinutes > 0 ? `${lesson.readingMinutes} min` : "";
  const details = [lesson.course?.title, kinds[lesson.kind ?? "base"], minutes];

  return (
    <Line
      href={lessonLink(lesson)}
      marker={number}
      title={lesson.title}
      detail={lesson.subtitle}
      facts={details.filter((detail): detail is string => Boolean(detail))}
      cue="Ler aula"
    />
  );
}
