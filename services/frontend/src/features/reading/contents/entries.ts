import { prompts } from "~/features/reading/actions/prompts";
import { sourceAnchor } from "~/features/reading/completion";
import { type Chapter, partition } from "~/features/reading/content/chapters";
import type { Mode } from "~/features/reading/modes";
import type { Reading } from "~/features/reading/publication";
import { exampleEntries } from "./examples";
import { theoryEntries } from "./theory";

export type Entry = Pick<Chapter, "id" | "title" | "level">;

export function entries(data: Reading, mode: Mode): Entry[] {
  const links =
    mode === "exercicios" ? exerciseEntries(data) : chapterEntries(data, mode);
  const source = sourceAnchor(data);

  if (source) {
    links.push({ id: source, title: "Fontes da aula" });
  }

  return links;
}

function chapterEntries({ lesson, study }: Reading, mode: Mode): Entry[] {
  const { theory, examples } = partition(
    lesson.content ?? [],
    study.fractionModel?.caption,
  );
  return mode === "exemplos"
    ? exampleEntries(examples, study)
    : theoryEntries(theory, study);
}

function exerciseEntries({ lesson, study }: Reading): Entry[] {
  return [
    { id: "verificacao", title: "Verificação da aula" },
    ...prompts(lesson).map((task) => ({ id: task.anchor, title: task.title })),
    ...(study.application
      ? [{ id: "questoes-da-unidade", title: "Aplique na prova" }]
      : []),
  ];
}
