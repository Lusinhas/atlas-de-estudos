import type { Entry } from "~/features/sync/database";

type Kind = [label: string, icon: string];

export const collections: Record<string, string> = {
  all: "Todas as coleções",
  review: "Fila de revisão",
  note: "Anotações",
  answer: "Respostas",
  progress: "Aulas e atividades",
  essay: "Rascunhos",
  training: "Treinos",
  bookmark: "Favoritos",
};

const kinds: Record<string, Kind> = {
  note: ["Anotação", "annotation"],
  answer: ["Resposta", "question"],
  progress: ["Aula concluída", "done"],
  essay: ["Rascunho", "essay"],
  training: ["Treino", "track"],
  bookmark: ["Favorito", "bookmark"],
};

const activities: Record<string, Kind> = {
  lesson: ["Aula concluída", "done"],
  exercise: ["Exercício concluído", "done"],
  question: ["Questão respondida", "question"],
  essay: ["Redação concluída", "essay"],
};

const fallback: Kind = ["Registro", "note"];
const generic: Kind = ["Atividade concluída", "track"];

const copies: Record<string, Kind> = {
  note: ["Cópia de anotação", "annotation"],
  essay: ["Cópia de rascunho", "essay"],
};

export function kindOf(group: string, entry: Entry, copy = false): Kind {
  if (copy) {
    return pick(copies, group) ?? pick(kinds, group) ?? fallback;
  }

  if (group === "progress" && training(entry)) {
    return pick(activities, String(entry.value.activity)) ?? generic;
  }

  return pick(kinds, group) ?? fallback;
}

function pick(names: Record<string, Kind>, key: string) {
  return Object.hasOwn(names, key) ? names[key] : undefined;
}

export function completion(group: string, entry: Entry) {
  const { title, activity } = entry.value;

  if (group !== "progress" || typeof title !== "string" || !title.trim()) {
    return undefined;
  }

  if (!training(entry)) {
    return "lesson";
  }

  return activity === "question" || activity === "essay" ? undefined : "training";
}

function training({ recordId, value }: Entry) {
  return !!value.trainingId || recordId.startsWith("training:");
}
