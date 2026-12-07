import type { Lesson } from "~/features/reading/publication";

export interface Resume {
  lesson?: Lesson;
  label: string;
  done: number;
}

export function resume(lessons: Lesson[], completed?: Set<string>): Resume {
  const done = lessons.filter((lesson) => completed?.has(lesson.slug)).length;
  const next = lessons.find((lesson) => !completed?.has(lesson.slug));
  const first = lessons[0];

  if (!done || !first) {
    return { lesson: first, label: first ? `Começar: ${first.title}` : "", done };
  }

  if (!next) {
    return { lesson: first, label: "Rever o curso", done };
  }

  return { lesson: next, label: `Continuar: ${next.title}`, done };
}
