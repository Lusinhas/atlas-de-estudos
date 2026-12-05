import {
  localHref,
  object,
  type useNotebook,
  words,
} from "@/application/data/notebook";

export type Entry = ReturnType<typeof useNotebook>[number];

export const collections = {
  note: "Anotações",
  answer: "Respostas",
  progress: "Aulas concluídas",
  essay: "Rascunhos",
  training: "Treinos",
  bookmark: "Favoritos",
  setting: "Preferências",
} as const;

export function isReview(entry: Entry) {
  const value = object(entry.value);

  return (
    entry.collection === "answer" && (value.review === true || value.correct === false)
  );
}

export function entryTitle(entry: Entry) {
  const value = object(entry.value);

  return (
    words(value.title || value.anchorLabel || value.questionTitle || value.subject) ||
    collections[entry.collection]
  );
}

export function reference(entry: Entry) {
  const value = object(entry.value);
  const href = localHref(value.href);

  if (href) {
    return href;
  }

  if (entry.collection === "answer") {
    return `/questoes/${encodeURIComponent(entry.recordId)}`;
  }

  if (entry.collection === "essay") {
    return `/redacoes/${encodeURIComponent(entry.recordId)}`;
  }

  if (entry.collection === "training") {
    return `/treinos/${encodeURIComponent(entry.recordId)}`;
  }

  if (entry.collection === "progress") {
    return `/aulas/${encodeURIComponent(entry.recordId)}`;
  }

  return undefined;
}

export function summary(entry: Entry) {
  const value = object(entry.value);
  const writing = words(value.body || value.text || value.writing);
  const choice = words(value.choice);

  if (
    entry.collection === "answer" &&
    value.answerFormat === "sum" &&
    /^\d{2,3}$/u.test(choice)
  ) {
    return { label: "Soma", value: choice };
  }

  if (entry.collection === "answer" && !writing && /^[A-E]$/.test(choice)) {
    return { label: "Alternativa", value: choice };
  }

  return { label: null, value: writing || choice };
}
