import { type Chapter, partition } from "~/features/reading/content/chapters";
import type { Block, Reading, Study } from "~/features/reading/publication";
import { type ReadingPage, readingPages } from "~/features/reading/sections";

export interface Entry {
  id: string;
  title: string;
  depth: number;
}

export function theoryEntries(theory: Chapter[], study: Study): Entry[] {
  const { main, additional } = readingPages(theory, study.concept);
  const links = main.flatMap(pageEntries);

  if (study.fractionModel && theory.length) {
    links.splice(1, 0, {
      id: "representacao-fracoes",
      title: "Modelo de frações",
      depth: 1,
    });
  }

  links.push(...supplements(study));
  links.push(...additional.flatMap(pageEntries));

  if (study.unit?.terms?.length) {
    links.push({ id: "conceitos-da-unidade", title: "Conceitos da unidade", depth: 0 });
  }

  return links;
}

function pageEntries(page: ReadingPage): Entry[] {
  return page.chapters
    .filter((chapter) => chapter.level !== undefined)
    .map((chapter) => ({
      id: chapter.id,
      title: chapter.title,
      depth: chapter === page.chapters[0] ? 0 : 1,
    }));
}

function supplements(study: Study): Entry[] {
  const links: Entry[] = [];

  if (study.formulaRelation) {
    links.push({ id: "relacao-da-aula", title: "Leia a relação", depth: 0 });
  }

  if (study.formulaGuide) {
    links.push({ id: "formulas-da-aula", title: "Fórmulas da aula", depth: 0 });
  }

  if (study.concept) {
    links.push({ id: "materia-em-detalhe", title: "O assunto em detalhes", depth: 0 });
  }

  return links;
}

export function sectionMinutes({
  lesson,
  study,
}: Reading): ReadonlyMap<string, number> {
  const total = lesson.readingMinutes;
  const chapters = partition(lesson.content ?? [], study.fractionModel?.caption).theory;
  const { main, additional } = readingPages(chapters, study.concept);
  const pages = [...main, ...additional];
  const counts = pages.map(pageWords);
  const sum = counts.reduce((value, count) => value + count, 0);
  const titled = pages.filter((page) => page.chapters[0].level !== undefined);

  if (total <= 0 || sum <= 0 || titled.length < 2) {
    return new Map();
  }

  return new Map(
    titled.map((page) => [
      page.chapters[0].id,
      Math.max(1, Math.round((total * pageWords(page)) / sum)),
    ]),
  );
}

function pageWords(page: ReadingPage) {
  return page.chapters
    .flatMap((chapter) => chapter.blocks)
    .reduce((count, block) => count + blockWords(block), 0);
}

function blockWords(block: Block) {
  const items = Array.isArray(block.items) ? block.items : [];
  const texts = [block.text, ...items].filter((text) => typeof text === "string");

  return texts.join(" ").split(/\s+/).filter(Boolean).length;
}
