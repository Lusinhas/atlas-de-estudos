import { expect, test } from "bun:test";
import { contentSchema } from "@atlas/core";
import { explained } from "../../src/archive/notes";

const candidates = [
  "Para um polinômio de coeficientes inteiros e termo constante diferente de zero,",
  "uma raiz racional, escrita como \\(p/q\\) em forma irredutível e com \\(q>0\\),",
  "tem \\(p\\) divisor do termo constante e \\(q\\) divisor do coeficiente de maior grau.",
  "Isso produz candidatos que ainda precisam ser testados.",
].join(" ");
const signs = [
  "Conte quantas vezes o fator associado à raiz aparece.",
  "Uma multiplicidade ímpar muda o sinal do polinômio ao atravessar a raiz;",
  "uma par conserva o sinal dos dois lados.",
].join(" ");

test("a teoria anterior mostra como testar e aproximar raízes", () => {
  const content = [candidates, signs].map((text) => ({
    type: "paragraph",
    role: "body",
    text,
  }));
  const projected = contentSchema.parse(explained(content, "matematica"));
  const [rational, bisection] = projected;

  expect(rational?.type === "paragraph" && rational.text).toContain("P(2)");
  expect(rational?.type === "paragraph" && rational.text).toContain("P(1)");
  expect(bisection?.type === "paragraph" && bisection.text).toContain("bisseção");
  expect(bisection?.type === "paragraph" && bisection.text).toContain("\\sqrt2");
  expect(explained(projected, "matematica")).toEqual(projected);
});
