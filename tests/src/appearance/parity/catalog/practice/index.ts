import type { CatalogPage, ReadCatalog } from "~/appearance/parity/catalog";
import { record, rows, slug, text } from "~/appearance/parity/catalog/fields";
import { screens } from "~/appearance/visual/cases";
import { book } from "./exams";
import { essays } from "./writing";

export async function practiceCases(read: ReadCatalog): Promise<CatalogPage[]> {
  const known = new Set<string>(Object.values(screens));
  const [boards, prompts] = await Promise.all([
    exams(read, known),
    essays(read, known),
  ]);

  return [...boards, ...prompts];
}

export async function exams(read: ReadCatalog, known: Set<string>) {
  const directory = rows(record(await read("/api/institutions")).items);
  const result: CatalogPage[] = [];
  const visited = new Set<string>();
  let sampled = 0;

  for (const institution of directory) {
    const board = slug(institution.slug, "a banca de prova");

    if (visited.has(board)) {
      continue;
    }

    visited.add(board);
    const pages = await book(read, board, text(institution.shortName, board), known);

    if (pages.length) {
      result.push(...pages);
      sampled++;
    }

    if (sampled === 2) {
      break;
    }
  }

  if (!sampled) {
    throw new Error("O catálogo público não oferece cadernos com questões por banca.");
  }

  return result;
}
