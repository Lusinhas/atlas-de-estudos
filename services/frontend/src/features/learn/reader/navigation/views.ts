import { exerciseSequence, lessonParts, worked } from "../activities";
import { distribute } from "../placement";
import { referencesLast } from "../references/collect";
import type { Chapter, Part } from "../structure";
import { separateTasks } from "../tasks";

export const modes = {
  teoria: "Teoria",
  exemplos: "Exemplos resolvidos",
  exercicios: "Exercícios",
  rapida: "Aula rápida",
} as const;

export type Mode = keyof typeof modes;
export type Views = Record<Mode, Part[]>;
export type Availability = Record<Mode, readonly unknown[]>;

export function lessonViews(parts: Part[]): Views {
  const { chapters, references } = lessonParts(parts);
  const expanded = chapters.flatMap(worked);
  const theory = expanded.filter((chapter) => chapter.style === "theory");
  const bibliography = referencesLast(references);
  const exercises = exerciseSequence(exerciseChapters(expanded));
  const { reading, practice } = separateTasks(theory, exercises);
  const examples = expanded.filter((chapter) => chapter.style === "example");
  const placed = distribute(reading, examples, practice, expanded);

  return {
    teoria: [...placed.theory, ...bibliography],
    exemplos: placed.examples.length ? [...placed.examples, ...bibliography] : [],
    exercicios: placed.practice.length ? [...placed.practice, ...bibliography] : [],
    rapida: [...expanded, ...bibliography],
  };
}

export function modeOf(value: string | null, views: Availability): Mode {
  if (
    value === "rapida" ||
    value === "exercicios" ||
    (value === "exemplos" && views[value].length)
  ) {
    return value;
  }

  return "teoria";
}

function exerciseChapters(chapters: Chapter[]) {
  const explicit = chapters.some((chapter) => chapter.style === "exercise");

  return chapters
    .filter(
      (chapter) =>
        chapter.style === "exercise" ||
        (!explicit && chapter.style === "theory" && embeddedExercise(chapter)),
    )
    .map((chapter) => ({ ...chapter, style: "exercise" as const, level: 2 }));
}

function embeddedExercise({ blocks }: Chapter) {
  return (
    blocks.some((block) => block.type === "paragraph" && block.role === "question") &&
    blocks.some(
      (block) =>
        block.type === "callout" &&
        block.tone === "success" &&
        block.title === "Resposta",
    )
  );
}
