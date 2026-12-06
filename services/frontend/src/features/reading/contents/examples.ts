import type { Chapter } from "~/features/reading/content/chapters";
import {
  availableExamples,
  examplePages,
  workedPages,
} from "~/features/reading/examples";
import type { Study } from "~/features/reading/publication";

export function exampleEntries(examples: Chapter[], study: Study) {
  const links = [];

  if (availableExamples(study).length) {
    links.push({ id: "exemplo", title: "Exemplo adaptado de vestibular" });
  }

  const { opening, chapters } = examplePages(examples);
  if (opening) {
    links.push({ id: "exemplo-guiado", title: "Outro exemplo guiado" });
  }

  if (study.guided) {
    links.push({ id: "estudo-guiado", title: study.guided.title });
  }

  return [
    ...links,
    ...workedPages(chapters, study.formulaGuide).map(({ id, title, chapter }) => ({
      id,
      title,
      level: chapter?.level,
    })),
  ];
}
