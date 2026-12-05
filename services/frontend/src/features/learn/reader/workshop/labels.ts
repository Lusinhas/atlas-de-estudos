import type { ReadingPart } from "../../study/types";
import type { Chapter } from "../structure";
import { exerciseSignature } from "./signature";

export type ExerciseKind = "practice" | "advanced";
export interface ExerciseLabel {
  from?: string;
  prompt?: string;
  aliases?: string[];
  kind?: ExerciseKind;
  title?: string;
}
export type ExerciseLabels = Readonly<Record<string, ExerciseLabel>>;
export interface Activity {
  kind: ExerciseKind;
  title: string;
  label: string;
}

const advanced = new Set([
  "Problema de aprofundamento",
  "Exercício de aprofundamento",
  "Aprofundamento",
]);
const generic = new Set([
  "Pratique",
  "Prática",
  "Sua vez",
  "Exercício",
  "Exercício da aula",
  "Primeiro exercício",
  ...advanced,
]);

export function presentExercises(
  parts: ReadingPart[],
  labels: ExerciseLabels = {},
  sources: ReadingPart[] = [],
) {
  const references = new Map(
    sources
      .filter((p) => p.kind !== "references")
      .map((p) => [p.id, p.kind === "chapter" ? (p.exampleTitle ?? p.title) : p.title]),
  );
  const practice: Chapter[] = [];
  const challenges: Chapter[] = [];
  const other: ReadingPart[] = [];

  for (const part of parts) {
    if (part.kind !== "chapter" || part.style !== "exercise") {
      other.push(part);
      continue;
    }

    const name = part.exerciseTitle ?? part.title ?? "";
    const entry = matching(labels[part.id], part, name);
    const kind = entry?.kind ?? (advanced.has(name) ? "advanced" : "practice");
    const group = kind === "advanced" ? challenges : practice;
    const activity = label(
      kind,
      name,
      entry,
      references.get(part.theoryAnchor ?? ""),
      group.length + 1,
    );
    group.push({ ...part, activity });
  }

  return [...practice, ...challenges, ...other];
}

function matching(entry: ExerciseLabel | undefined, chapter: Chapter, name: string) {
  if (entry?.from !== undefined && entry.from !== name) {
    return;
  }

  if (entry?.prompt === undefined) {
    return entry;
  }

  const signature = exerciseSignature(chapter);

  return entry.prompt === signature || entry.aliases?.includes(signature)
    ? entry
    : undefined;
}

function label(
  kind: ExerciseKind,
  native: string,
  entry: ExerciseLabel | undefined,
  source: string | undefined,
  number: number,
): Activity {
  const edited = entry?.title?.trim();
  const title =
    (entry?.from !== undefined && edited) ||
    specific(native) ||
    edited ||
    specific(source);
  const prefix = kind === "advanced" ? "Aprofundamento" : "Prática";

  return { kind, title: title || `${prefix} ${number}`, label: title ? prefix : "" };
}

function specific(title?: string) {
  const text = title?.trim();

  return text && !generic.has(text) ? text : undefined;
}
