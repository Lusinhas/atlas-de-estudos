import { expect, test } from "bun:test";
import { questionCaption, questionLead } from "@atlas/core/citations";

const institution = {
  slug: "unicamp",
  name: "Universidade Estadual de Campinas",
  shortName: "Unicamp",
};
const caption = (value: string | null) => questionCaption(value, institution, 2005);

test("o rótulo sintético da mesma edição desaparece nas três formas da instituição", () => {
  expect(caption("Deslocamento vertical · Unicamp 2005")).toBe("Deslocamento vertical");
  expect(caption("Eixo · Altura · Universidade Estadual de Campinas 2005")).toBe(
    "Eixo · Altura",
  );
  expect(caption("COMVEST 2005")).toBeNull();
  expect(caption(null)).toBeNull();
});

test("uma legenda ou referência de outra origem conserva toda a redação", () => {
  for (const value of [
    "Trabalho de campo na Unicamp 2005",
    "Imagem · Unicamp 2004",
    "Imagem · Fuvest 2005",
    "Desenho · Unicamp 2005, p. 3",
    "Resultados publicados em 2005",
  ]) {
    expect(caption(value)).toBe(value);
  }
});

test("o comando genérico do gráfico preserva operações, medidas e menções em prosa", () => {
  expect(questionLead("De acordo com o gráfico ao lado, determine:")).toBe(
    "De acordo com o gráfico",
  );
  expect(questionLead("Com base no gráfico ao lado, calcule a altura.")).toBe(
    "Com base no gráfico, calcule a altura.",
  );

  for (const text of [
    "De acordo com o gráfico ao lado da tabela, determine a altura.",
    "A legenda diz “De acordo com o gráfico ao lado, determine:”.",
    "Considere o comprimento do lado do quadrado.",
  ]) {
    expect(questionLead(text)).toBe(text);
  }
});
