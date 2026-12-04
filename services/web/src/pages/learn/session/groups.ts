import type { TrainingItemDto } from "@atlas/core";
import { type Activity, activity } from "../track/activity";

const kinds = {
  lessons: ["Aulas", "Ler aula"],
  practice: ["Exercícios do Atlas", "Praticar"],
  questions: ["Questões de vestibular", "Resolver"],
  essays: ["Redações", "Abrir proposta"],
} as const;

export function activityGroups(items: TrainingItemDto[]) {
  const collections: Record<Activity["kind"], Activity[]> = {
    lessons: [],
    practice: [],
    questions: [],
    essays: [],
  };

  for (const item of items) {
    const entry = activity(item);

    if (entry) {
      collections[entry.kind].push(entry);
    }
  }

  let next = 1;
  const order = Object.keys(kinds) as Activity["kind"][];

  return order.flatMap((kind) => {
    const entries = collections[kind];
    const [title, cue] = kinds[kind];
    const start = next;
    next += entries.length;

    return entries.length ? [{ kind, title, cue, start, entries }] : [];
  });
}
