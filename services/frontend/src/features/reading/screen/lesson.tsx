import { Exercises, type Progress } from "~/features/reading/actions";
import { Examples } from "~/features/reading/content";
import type { Mode } from "~/features/reading/layout";
import { Circuit, Interest } from "~/features/reading/pilots";
import type { Reading } from "~/features/reading/publication";
import { Theory } from "~/features/reading/sections";
import type { Reader } from "~/features/reading/verification";
import { Quick } from "./quick";

interface LessonProps {
  mode: Mode;
  data: Reading;
  progress: Progress;
  reader: Reader;
}

export function Lesson({ mode, data, progress, reader }: LessonProps) {
  const { lesson } = data;

  if (mode === "exemplos") {
    return <Examples data={data} />;
  }

  if (mode === "exercicios") {
    return <Exercises data={data} progress={progress} reader={reader} />;
  }

  if (mode === "rapida") {
    return <Quick data={data} progress={progress} reader={reader} />;
  }

  return (
    <>
      {lesson.urlSlug === "exponenciais-juros-e-meia-vida" && (
        <Interest id={lesson.id} />
      )}
      {lesson.urlSlug === "corrente-circuitos-e-consumo-de-energia" && (
        <Circuit id={lesson.id} />
      )}
      <Theory data={data} />
    </>
  );
}
