import { useMemo } from "react";
import {
  type Entry,
  entries,
  type ReadState,
  sectionMinutes,
  useReadState,
} from "~/features/reading/contents";
import { availableExamples } from "~/features/reading/examples";
import { type Mode, modesFor } from "~/features/reading/modes";
import { useProgress } from "~/features/reading/progress";
import type { Reading } from "~/features/reading/publication";
import { type Part, stages } from "~/features/reading/trail";
import { type Quiz, useQuiz } from "~/features/reading/verification";
import { lessonLink } from "~/features/study/routing";
import { useReaderMode } from "./mode";

type Outline = Record<"teoria" | "exemplos" | "exercicios", Entry[]>;

const none: string[] = [];

export function useView(url: URL, data: Reading) {
  const path = lessonLink(data.lesson);
  const modes = useMemo(() => modesFor(data), [data]);
  const reader = useReaderMode(url, path, modes);
  const progress = useProgress(data.lesson, path);
  const quiz = useQuiz(data.lesson.id, progress);
  const outline = useMemo(() => outlineOf(data), [data]);
  const minutes = useMemo(() => sectionMinutes(data), [data]);
  const theory = useMemo(() => outline.teoria.map((entry) => entry.id), [outline]);
  const reading = useReadState(theory, progress.complete);
  const others = useMemo(() => idsOf(outline, reader.mode), [outline, reader.mode]);
  const spot = useReadState(others, false);
  const list = stages(modes, {
    complete: progress.complete,
    approved: progress.approved,
    missing: progress.missing,
    minutes: data.lesson.readingMinutes,
    examples: exampleCount(data, outline),
    sections: { done: reading.read.size, total: theory.length },
    answers: answered(quiz),
  });
  const parts = partsOf(outline, minutes, reader.mode, reading, spot);
  const strategy = data.lesson.course?.slug === "estrategias-de-prova";

  return {
    data,
    path,
    strategy,
    modes,
    progress,
    quiz,
    stages: list,
    parts,
    ...reader,
  };
}

export type View = ReturnType<typeof useView>;

function outlineOf(data: Reading): Outline {
  const top = (mode: Mode) => entries(data, mode).filter((entry) => !entry.depth);

  return {
    teoria: top("teoria"),
    exemplos: top("exemplos"),
    exercicios: top("exercicios"),
  };
}

function idsOf(outline: Outline, mode: Mode) {
  if (mode === "teoria" || mode === "rapida") {
    return none;
  }

  return outline[mode].map((entry) => entry.id);
}

function partsOf(
  outline: Outline,
  minutes: ReadonlyMap<string, number>,
  mode: Mode,
  reading: ReadState,
  spot: ReadState,
): Partial<Record<Mode, Part[]>> {
  const build = (key: keyof Outline) =>
    outline[key].map(({ id, title }) => ({
      id,
      title,
      minutes: key === "teoria" ? minutes.get(id) : undefined,
      status: key === "teoria" ? status(id, reading, mode === key) : place(id, spot),
    }));

  return {
    teoria: build("teoria"),
    exemplos: build("exemplos"),
    exercicios: build("exercicios"),
  };
}

function status(id: string, { current, read }: ReadState, active: boolean) {
  if (active && current === id) {
    return "current" as const;
  }

  return read.has(id) ? ("read" as const) : ("open" as const);
}

function place(id: string, { current }: ReadState) {
  return current === id ? ("current" as const) : ("open" as const);
}

function exampleCount(data: Reading, outline: Outline) {
  const boxes = outline.exemplos.filter((entry) => entry.id !== "exemplo");

  return availableExamples(data.study).length + boxes.length;
}

function answered({ quiz, score, answers }: Quiz) {
  if (!quiz || score) {
    return undefined;
  }

  const done = quiz.items.filter((item) => answers[item.id]).length;

  return { done, total: quiz.items.length };
}
