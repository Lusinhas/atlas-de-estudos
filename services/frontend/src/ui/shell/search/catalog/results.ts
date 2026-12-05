import type { LessonSearchHitDto, SearchResultDto } from "@atlas/core";

import { questionLabel } from "@/application/data/catalog/labels";
import { searchOrder } from "@/application/data/catalog/order";
import { route } from "@/application/data/navigation/paths";
import { readingNoun, readingPath } from "@/application/data/navigation/reading";
import { previewText } from "@/ui/material/preview/excerpt.ts";
import type { SymbolName } from "@/ui/symbols";

export interface Suggestion {
  href: string;
  title: string;
  category: string;
  detail?: string;
  icon: SymbolName;
}

export const starters: Suggestion[] = [
  { href: "/aulas", title: "Biblioteca de aulas", category: "Aulas", icon: "book" },
  {
    href: "/questoes",
    title: "Banco de questões",
    category: "Questões",
    icon: "question",
  },
  {
    href: "/redacoes",
    title: "Oficina de redação",
    category: "Redações",
    icon: "write",
  },
];

export function suggestions(result: SearchResultDto): Suggestion[] {
  const groups = {
    lessons: result.lessons.map(reading),
    strategies: result.strategies?.map(reading) ?? [],
    questions: result.questions.map((item) => ({
      href: route("questoes", item.id),
      title: previewText(item.statementPreview) || item.subject?.name || "Questão",
      icon: "question" as const,
      category: questionLabel(item.number),
      detail: `${item.exam.institution.shortName} · ${item.exam.year}`,
    })),
    essays: result.essays.map((item) => ({
      href: route("redacoes", item.id),
      title: item.title,
      icon: "write" as const,
      category: "Proposta de redação",
      detail: [item.institution?.shortName, item.year].filter(Boolean).join(" · "),
    })),
  } satisfies Record<string, Suggestion[]>;

  return searchOrder(result.intent).flatMap<Suggestion>((key) => groups[key]);
}

export function searchPath(term: string) {
  return `/busca?${new URLSearchParams({ busca: term })}`;
}

function reading(item: LessonSearchHitDto): Suggestion {
  const strategy = readingNoun(item.courseSlug) === "Estratégia";

  return {
    href: readingPath(item.courseSlug, item.urlSlug || item.slug),
    title: item.title,
    icon: strategy ? "compass" : "book",
    category: strategy ? "Estratégia de prova" : "Aula",
    detail: `${item.readingMinutes} min de leitura`,
  };
}
