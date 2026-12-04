import type { Assets } from "@/ui/material";
import type { Mode, Views } from "../../reader/navigation/views";
import type { Chapter, Part } from "../../reader/structure";
import { isolateWorked, withGuide, withModel, withRelation } from "../math";
import { firstLook } from "../opening";
import type { ReadingPart, Study } from "../types";
import { bibliography } from "./bibliography";
import { mergeTopics } from "./merge";
import { application, concepts, examples } from "./sections";

type ReadingViews = Record<Mode, ReadingPart[]> & { rapida: Part[] };

export function readingViews(
  views: Views,
  study?: Study | null,
  subtitle?: string | null,
  assets: Assets = [],
  course?: string,
): ReadingViews {
  const chapter = (parts: Part[]) => parts.filter((part) => part.kind === "chapter");
  const archived = chapter(views.rapida);
  const source = chapter(views.teoria);
  const first = firstLook(source);
  const remaining = source.filter(
    (item) => item !== first?.opening && item !== first?.term,
  );
  const chapters = mergeTopics(remaining, study, archived, course);
  const more = examples(study, first, assets);
  const moved = [...chapter(views.exemplos), ...chapter(views.exercicios)];

  if (first) {
    moved.push(first.opening);

    if (first.term) {
      moved.push(first.term);
    }
  }

  const { detail, glossary } = concepts(
    [...archived, ...chapters],
    study,
    moved,
    course,
  );
  const theory: ReadingPart[] = [...chapters];
  const originals = [...more, ...chapter(views.exemplos)];
  const practice = [
    ...exerciseContexts(chapter(views.exercicios), originals),
    ...application(study),
  ];
  const sources = bibliography(views.rapida, study);

  if (detail) {
    const start = subtitle ? chapters.findIndex((item) => item.title === subtitle) : -1;
    theory.splice(start >= 0 ? start : theory.length, 0, detail);
  }

  if (glossary) {
    theory.push(glossary);
  }

  const guide = study?.formulaGuide;
  const isolated = isolateWorked(theory, guide);
  const rules = guide ? withGuide(isolated.theory, guide, false) : theory;
  const relations = study?.formulaRelation
    ? withRelation(rules, study.formulaRelation)
    : rules;
  const illustrated = study?.fractionModel
    ? withModel(relations, study.fractionModel)
    : relations;
  const worked = guide?.example
    ? withGuide(originals, guide, true, isolated.aliases)
    : originals;

  return {
    teoria: [...illustrated, ...sources],
    exemplos: worked.length ? [...worked, ...sources] : [],
    exercicios: practice.length ? [...practice, ...sources] : [],
    rapida: [...chapter(views.rapida), ...sources],
  };
}

function exerciseContexts(practice: Chapter[], examples: ReadingPart[]) {
  const targets = new Set(
    examples.flatMap((part) => [
      part.id,
      ...(part.aliases ?? []),
      part.kind === "chapter" ? part.anchor : undefined,
    ]),
  );

  return practice.map((item) =>
    item.theoryAnchor && targets.has(item.theoryAnchor)
      ? { ...item, contextMode: "exemplos" as const }
      : item,
  );
}
