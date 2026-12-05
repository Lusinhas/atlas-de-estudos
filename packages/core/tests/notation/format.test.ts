import { expect, test } from "bun:test";
import { notation } from "@atlas/core/notation";

test("os fatores de uma tabela conservam parênteses, expoente e pontuação", () => {
  expect(notation("(x−r)", "matematica")).toBe("\\((x-r)\\)");
  expect(notation("(x−r)²", "matematica")).toBe("\\((x-r)^{2}\\)");
  expect(notation("Divida por (x−r), depois use (x−r)².", "matematica")).toBe(
    "Divida por \\((x-r)\\), depois use \\((x-r)^{2}\\).",
  );
});

test("numeração, referências e semestres preservam sua escrita", () => {
  const text =
    "1. Leia os itens (a) e (b). 2. Veja p. 7, em 03/12/2026, no semestre 2026/2.";

  expect(notation(text, "matematica")).toBe(text);
});

test("fórmulas existentes e tuplas permanecem estáveis na segunda passagem", () => {
  const math = String.raw`Use \(x^2\) e \[T=2\pi\sqrt{l/g}\].`;
  const tuple = "O ponto (2, 3) e o vetor (−1; 1/2).";
  const result = String.raw`O ponto \((2,\,3)\) e o vetor \((-1;\,\frac{1}{2})\).`;

  expect(notation(math, "fisica")).toBe(math);
  expect(notation(tuple, "matematica")).toBe(result);
  expect(notation(result, "matematica")).toBe(result);
});

test("variáveis isoladas exigem o termo completo no contexto imediato", () => {
  const text = "Use a VARIÁVEL   x, o subíndice y e z divisor do número.";
  const formatted =
    "Use a VARIÁVEL   \\(x\\), o subíndice y e \\(z\\) divisor do número.";

  expect(notation(text, "matematica")).toBe(formatted);
  expect(notation("subvariável x", "matematica")).toBe("subvariável x");
  expect(notation("variável a - 2", "matematica")).toBe("variável \\(a-2\\)");
});

test("índice e expoente permanecem no mesmo termo da equação", () => {
  const indexed = ["x₁² = 9", "x_1^2 = 9", "x₁^2 = 9"];
  const powered = ["x²₁ = 9", "x^2_1 = 9"];

  for (const text of indexed) {
    expect(notation(text, "matematica")).toBe(String.raw`\(x_{1}^{2}=9\)`);
  }

  for (const text of powered) {
    expect(notation(text, "matematica")).toBe(String.raw`\(x^{2}_{1}=9\)`);
  }

  expect(notation("No íon carbonato, CO₃²⁻, use 2+2=4.", "quimica")).toBe(
    "No íon carbonato, CO₃²⁻, use \\(2+2=4\\).",
  );
});
