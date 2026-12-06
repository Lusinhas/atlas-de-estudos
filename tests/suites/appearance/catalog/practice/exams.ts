import type { ReadCatalog } from "~/appearance/catalog";
import { record, rows, slug, text } from "~/appearance/catalog/fields";
import { questions } from "./reading";

export const examResults = {
  kind: "exam-results" as const,
  name: "todos-os-cadernos",
  selector: "main form + :is(section, [data-catalog-results])",
};

export async function book(
  read: ReadCatalog,
  board: string,
  label: string,
  known: Set<string>,
) {
  const list = await read(`/api/exams?institutions=${board}&pageSize=18`);
  const items = rows(record(list).items);

  if (items.some((item) => record(item.institution).slug !== board)) {
    throw new Error(`O catálogo de provas ignorou o filtro da banca ${board}.`);
  }

  const item = items.find((row) => Number(row.questionCount) > 0);

  if (!item) {
    return [];
  }

  const id = slug(item.id, `o caderno de ${board}`);
  const detail = record(await read(`/api/exams/${id}?pageSize=30`));
  const exam = record(detail.exam);

  if (
    exam.id !== id ||
    record(exam.institution).slug !== board ||
    exam.year !== item.year ||
    !/^(?:19|20)\d{2}$/.test(String(exam.year))
  ) {
    throw new Error(`O detalhe da prova ${id} diverge da listagem de ${board}.`);
  }

  const title = text(exam.booklet || exam.title, `o título do caderno ${id}`);
  const printed = title
    .split(" · ")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" · ");
  const path = `/provas/${board}/${exam.year}?caderno=${id}`;
  const links = rows(record(detail.questions).items);
  const readers = await questions(read, links, board, known);
  const first = readers[0];

  if (!first) {
    return [];
  }

  const listCase = {
    name: `banca-${board}`,
    path: `/provas?instituicoes=${board}`,
    regions: [
      {
        name: "banca-selecionada",
        selector: 'main a[aria-current="true"][href="/provas"]',
        expected: label,
        kind: "institution-link" as const,
      },
      examResults,
      { name: "caderno", selector: `main a[href="${path}"] h3`, expected: printed },
    ],
  };
  const examCase = {
    name: `caderno-${board}-${exam.year}`,
    path,
    regions: [
      { name: "titulo", selector: "main h1:visible", expected: printed },
      { name: "edicao", selector: "main h1:visible + p", expected: label },
      {
        name: "questao-do-caderno",
        selector: `main a:is([href="${first.path}"], [href^="${first.path}?"]) h3`,
        expected: first.regions[0].expected,
      },
    ],
  };

  return [listCase, examCase, ...readers];
}
