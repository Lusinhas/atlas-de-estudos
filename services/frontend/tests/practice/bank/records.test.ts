import { expect, test } from "bun:test";
import { statementExcerpt } from "~/ui/practice";

const long = "Uma razão compara duas grandezas da mesma espécie e ".repeat(4);

test("o trecho guardado no caderno vem da prévia do enunciado em texto simples", () => {
  expect(statementExcerpt("  Qual é a razão\nentre vinte e dez?  ")).toBe(
    "Qual é a razão entre vinte e dez?",
  );
  expect(statementExcerpt(long)?.length).toBeLessThanOrEqual(121);
  expect(statementExcerpt(long)?.endsWith("…")).toBe(true);
});

test("sem prévia, o trecho junta os blocos de texto e some quando não há texto", () => {
  const blocks = [
    { type: "paragraph", text: "Calcule" },
    { type: "figure" },
    { text: "x." },
  ];

  expect(statementExcerpt(undefined, blocks)).toBe("Calcule x.");
  expect(statementExcerpt("", [{ type: "figure" }])).toBeUndefined();
});
