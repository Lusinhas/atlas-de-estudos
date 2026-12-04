import { expect, test } from "bun:test";
import { adaptedExampleDtoSchema } from "@atlas/core";
import { sourceDocument } from "@atlas/core/citations";

const pdf = "https://www.fuvest.br/wp-content/uploads/fuvest_2012_1fase_prova_V.pdf";
const link = adaptedExampleDtoSchema.shape.sourceUrl;

test("a página pertence ao documento da questão e preserva os parâmetros do PDF", () => {
  expect(sourceDocument(pdf, null, 15)).toBe(`${pdf}#page=15`);
  expect(sourceDocument(`${pdf}#page=3&zoom=90`, null, 15)).toBe(
    `${pdf}#page=15&zoom=90`,
  );
  expect(sourceDocument(`${pdf}#page=7`, null, null)).toBe(`${pdf}#page=7`);
  expect(sourceDocument(null, pdf, 15)).toBe(`${pdf}#page=15`);
  expect(sourceDocument(null, `${pdf}#page=7`, null)).toBe(pdf);
});

test("a página de uma reprodução não se transfere para um caderno diferente", () => {
  const summary = "https://example.org/questoes/resumo";
  const zip = "https://example.org/provas.zip";
  const stream = "https://documento.vunesp.com.br/documento/stream/AX";

  expect(sourceDocument(summary, pdf, 4)).toBe(pdf);
  expect(sourceDocument(summary, "https://example.org/instituicao/", 4)).toBeNull();
  expect(sourceDocument("file:///caderno.pdf", pdf, 4)).toBe(pdf);
  expect(sourceDocument(zip, null, 4)).toBe(zip);
  expect(sourceDocument(stream, null, 4)).toBe(`${stream}#page=4`);
});

test("o contrato aceita aulas já salvas e as fontes da API são públicas", () => {
  for (const value of [undefined, null, pdf]) {
    expect(link.parse(value)).toBe(value);
  }

  for (const value of ["file:///tmp/teste.pdf", "javascript:alert(1)", "/privado"]) {
    expect(link.safeParse(value).success).toBe(false);
    expect(sourceDocument(value, null, 2)).toBeNull();
  }

  expect(sourceDocument("https://usuario:senha@example.org/a.pdf", null, 2)).toBeNull();
  expect(sourceDocument("https://acervo.internal/a.pdf", null, 2)).toBeNull();
  expect(sourceDocument("https://nome_invalido.org/a.pdf", null, 2)).toBeNull();
});
