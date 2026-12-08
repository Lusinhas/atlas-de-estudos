import { prompts } from "~/features/reading/actions/prompts";
import { sourceAnchor } from "~/features/reading/completion";
import { type Chapter, partition } from "~/features/reading/content/chapters";
import {
  availableExamples,
  examplePages,
  workedPages,
} from "~/features/reading/examples";
import type { Mode } from "~/features/reading/modes";
import type { Reading, Study } from "~/features/reading/publication";
import { type Entry, theoryEntries } from "./theory";

export type { Entry } from "./theory";

export function entries(data: Reading, mode: Mode): Entry[] {
  if (mode === "rapida") {
    return [];
  }

  const links =
    mode === "exercicios" ? exerciseEntries(data) : chapterEntries(data, mode);
  const source = sourceAnchor(data);

  if (source) {
    links.push({ id: source, title: "Fontes da aula", depth: 0 });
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

function exampleEntries(examples: Chapter[], study: Study): Entry[] {
  const { opening, chapters } = examplePages(examples);
  const links = [
    availableExamples(study).length && ["exemplo", "Exemplo adaptado de vestibular"],
    opening && ["exemplo-guiado", "Outro exemplo guiado"],
    study.guided && ["estudo-guiado", study.guided.title],
    ...workedPages(chapters, study.formulaGuide).map(({ id, title }) => [id, title]),
  ];

  return links
    .filter((link): link is string[] => Array.isArray(link))
    .map(([id, title]) => ({ id, title, depth: 0 }));
}

function exerciseEntries({ lesson, study }: Reading): Entry[] {
  const strategy = lesson.course?.slug === "estrategias-de-prova";
  const verification = `Verificação da ${strategy ? "estratégia" : "aula"}`;
  const tasks = prompts(lesson).map((task) => [task.anchor, task.title]);
  const application = study.application
    ? [["questoes-da-unidade", "Aplique na prova"]]
    : [];

  return [["verificacao", verification], ...tasks, ...application].map(
    ([id, title]) => ({ id, title, depth: 0 }),
  );
}
