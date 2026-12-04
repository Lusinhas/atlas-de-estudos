import { expect, test } from "bun:test";
import type { FormulaRelationDto } from "@atlas/core";
import { archivedRelation } from "../../src/preparation/relations";

const description: Omit<FormulaRelationDto, "tex"> = {
  spoken: "A razão entre os dois comprimentos.",
  terms: [["r", "razão"]],
  interpretation: "Os comprimentos usam a mesma unidade.",
  sources: [["Caderno", "https://example.org/caderno"]],
};

test("a relação preserva raiz, quociente, expoente e índice", () => {
  const numerator = ["msup", ["mi", "Δx"], ["mn", "2"]];
  const denominator = ["msub", ["mi", "d"], ["mo", "⊥"]];
  const radical = ["msqrt", ["mfrac", numerator, denominator]];
  const expression = ["mrow", ["mi", "r"], ["mo", "="], radical];

  expect(archivedRelation.parse({ ...description, expression })).toEqual({
    ...description,
    tex: "r = \\sqrt{\\frac{{\\Delta x}^{2}}{{d}_{\\perp}}}",
  });
});

test("a relação mantém a notação dos elementos e suas cargas", () => {
  const formula = ["msup", ["mi", "Cl"], ["mo", "−"]];
  const expression = ["mrow", ["mo", "["], formula, ["mo", "]"]];
  const relation = archivedRelation.parse({ ...description, expression });

  expect(relation.tex).toBe("[ {\\mathrm{Cl}}^{-} ]");
});

test("distingue barras de módulo e de probabilidade condicional", () => {
  const bar = ["mo", "|"];
  const absolute = ["mrow", bar, ["mi", "τ"], bar];
  const conditional = ["mrow", ["mi", "A"], bar, ["mi", "B"]];

  expect(archivedRelation.parse({ ...description, expression: absolute }).tex).toBe(
    "\\lvert \\tau \\rvert",
  );
  expect(archivedRelation.parse({ ...description, expression: conditional }).tex).toBe(
    "A \\mid B",
  );
});

test("aceita somente nós, aridades e símbolos matemáticos reconhecidos", () => {
  const invalid = [
    ["mrow"],
    ["mfrac", ["mn", "1"]],
    ["msqrt", ["mi", "a"], ["mi", "b"]],
    ["mi", "a", "b"],
    ["mi", { a: true }],
    ["mi", "\\href{https://example.org}{x}"],
    ["mo", "}"],
    ["mn", "1<script>"],
    ["mrow", ["script", "test"]],
  ];

  for (const expression of invalid) {
    expect(archivedRelation.safeParse({ ...description, expression }).success).toBe(
      false,
    );
  }
});
