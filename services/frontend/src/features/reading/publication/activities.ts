import type { Chapter } from "~/features/reading/content/chapters";
import {
  type ActivityLabel,
  fractionLesson,
  fractionPractice,
  otherTitles,
} from "./titles";

type Guided = Chapter & { origin: NonNullable<Chapter["origin"]> };

const commented = "Resolução comentada";
const advanced = "Problema de aprofundamento";

export function activityLabel(slug: string, chapter: Chapter, index: number) {
  const authored = chapter.blocks.find((block) => block.activity?.title);

  if (slug === fractionLesson && fractionPractice[chapter.id] && !authored) {
    return {
      label: fractionPractice[chapter.id],
      position: Object.keys(fractionPractice).indexOf(chapter.id),
    };
  }

  const explicit = authored?.activity?.title;
  const title =
    explicit ??
    otherTitles[slug]?.[chapter.title] ??
    chapter.title ??
    `Prática ${index + 1}`;

  return {
    label: describe(chapter, title),
    position: explicit ? 1 : order(chapter),
  };
}

function describe(chapter: Chapter, title: string) {
  const { origin } = chapter;
  const label: ActivityLabel = {
    anchor: origin
      ? origin.example
        ? `${origin.anchor}-pratica`
        : origin.anchor
      : chapter.id.replace(/^secao-(\d+)$/, (_, n) => `aula-secao-${Number(n) + 1}`),
    title,
    category: chapter.title === advanced ? "Aprofundamento" : "Prática",
  };

  if (guided(chapter)) {
    label.review = ["Rever o exemplo", `?modo=exemplos#${chapter.origin.anchor}`];
  } else if (origin && !origin.example) {
    label.answer = "Conferir resposta";
  }

  return label;
}

function order(chapter: Chapter) {
  if (chapter.title === advanced) {
    return 3;
  }

  if (guided(chapter)) {
    return 2;
  }

  return chapter.title === commented ? 0 : 1;
}

function guided(chapter: Chapter): chapter is Guided {
  return !!chapter.origin?.example && chapter.title !== commented;
}
