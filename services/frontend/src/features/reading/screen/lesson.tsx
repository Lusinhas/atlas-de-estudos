import { Exercises } from "~/features/reading/actions";
import { QuickCheck, readCheck } from "~/features/reading/check";
import {
  Ending,
  Sources,
  verificationTarget,
  verifying,
} from "~/features/reading/completion";
import { Examples } from "~/features/reading/content";
import { Circuit, Interest } from "~/features/reading/pilots";
import { Quick } from "~/features/reading/quick";
import { Theory } from "~/features/reading/sections";
import type { View } from "./view";

export function Lesson({ view }: { view: View }) {
  const { mode, data, progress, quiz, path, strategy, change } = view;
  const reader = { path, strategy, change };

  if (mode === "exemplos") {
    return <Examples data={data} />;
  }

  if (mode === "exercicios") {
    return <Exercises data={data} progress={progress} reader={reader} quiz={quiz} />;
  }

  if (mode === "rapida") {
    return <Quick data={data} progress={progress} reader={reader} />;
  }

  return <TheoryStage view={view} />;
}

function TheoryStage({ view }: { view: View }) {
  const { data, progress, strategy, change } = view;
  const { lesson } = data;
  const check = readCheck(data.study.check);

  return (
    <>
      {lesson.urlSlug === "exponenciais-juros-e-meia-vida" && (
        <Interest id={lesson.id} />
      )}
      {lesson.urlSlug === "corrente-circuitos-e-consumo-de-energia" && (
        <Circuit id={lesson.id} />
      )}
      <Theory data={data} />
      {check && <QuickCheck check={check} />}
      <Sources data={data} />
      <Ending
        progress={progress}
        strategy={strategy}
        shortcut={shortcut(view)}
        change={change}
      />
    </>
  );
}

function shortcut({ stages, progress, path }: View) {
  const index = stages.findIndex((stage) => stage.key === "teoria");
  const after = stages[index + 1]?.key;
  const later = stages.some((stage) => stage.key === "exercicios");

  return verifying(progress) && later && after !== "exercicios"
    ? verificationTarget(path)
    : undefined;
}
