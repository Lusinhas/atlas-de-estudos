import type { LessonDetailDto } from "@atlas/core";
import type { ExerciseLabels } from "./labels";

export async function withExercises(detail: LessonDetailDto) {
  const { default: data } = await import("../../../../../resources/exercises.json");
  const catalog: Readonly<Record<string, unknown>> = data;
  const value = catalog[detail.lesson.id];
  const selected: Record<string, ExerciseLabels[string]> = Object.create(null);

  if (value && typeof value === "object" && !Array.isArray(value)) {
    for (const [id, entry] of Object.entries(value)) {
      if (entry && typeof entry === "object") {
        selected[id] = {
          prompt: typeof entry.prompt === "string" ? entry.prompt : undefined,
          aliases: Array.isArray(entry.aliases)
            ? entry.aliases.filter(
                (alias: unknown): alias is string => typeof alias === "string",
              )
            : undefined,
          from: typeof entry.from === "string" ? entry.from : undefined,
          title: typeof entry.title === "string" ? entry.title : undefined,
          kind:
            entry.kind === "advanced" || entry.kind === "practice"
              ? entry.kind
              : undefined,
        };
      }
    }
  }

  return { ...detail, exercises: selected };
}
