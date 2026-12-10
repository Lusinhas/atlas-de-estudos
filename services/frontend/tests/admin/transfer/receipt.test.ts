import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { emptyReceipt, merge, type Receipt } from "~/features/admin/package";
import { Summary } from "~/features/admin/transfer/receipt";

const biologia = { id: "disciplina-biologia", title: "biologia" };

test("o recibo soma os volumes e lista uma vez o que a importação criou", () => {
  const first = merge(emptyReceipt, {
    imported: { questions: 2, areas: 1 },
    createdAreas: ["natureza"],
    createdCourses: [biologia],
    createdModules: ["entrada"],
    draftLessons: 2,
  });
  const receipt = merge(first, {
    imported: { questions: 3 },
    createdAreas: ["natureza", "humanas"],
    createdCourses: [biologia],
    createdModules: ["entrada", "substituta"],
    draftLessons: 1,
  });

  expect(receipt).toEqual({
    imported: { questions: 5, areas: 1 },
    createdAreas: ["natureza", "humanas"],
    createdCourses: [biologia],
    createdModules: ["entrada", "substituta"],
    draftLessons: 3,
  });
  expect(merge(receipt, {})).toEqual(receipt);
});

test("o recibo nomeia as coleções e leva às categorias criadas", () => {
  const html = render({
    ...emptyReceipt,
    imported: { questions: 5, essays: 0 },
    createdAreas: ["natureza"],
  });

  expect(html).toContain("Pacote importado");
  expect(html).toContain("<dt>Questões:</dt><dd>5</dd>");
  expect(html).not.toContain("Propostas de redação");
  expect(html).toContain('href="/admin/categorias/natureza"');
  expect(html).toContain("Dar nome à categoria natureza");
  expect(html).not.toContain("rascunho");
});

test("o recibo leva às disciplinas, às etapas e às aulas criadas", () => {
  const html = render({
    ...emptyReceipt,
    imported: { lessons: 64 },
    createdCourses: [biologia],
    createdModules: ["entrada", "substituta"],
    draftLessons: 1,
  });

  expect(html).toContain('href="/admin/disciplinas/disciplina-biologia"');
  expect(html).toContain("Revisar a disciplina biologia");
  expect(html).toContain("A importação criou 2 etapas provisórias");
  expect(html).toContain('href="/admin/etapas?busca=importada"');
  expect(html).toContain("1 aula nova entrou como rascunho na etapa Aulas importadas");
  expect(html).toContain('href="/admin/aulas"');
  expect(html).not.toContain("categoria natureza");
});

function render(receipt: Receipt) {
  return renderToStaticMarkup(createElement(Summary, { receipt }));
}
