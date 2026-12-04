import { expect, test } from "bun:test";
import { parseAtlasMarkup, plainTextFromMarkup } from "@atlas/core/markup";

test("texto sem marcação mantém o original e normaliza espaços no texto simples", () => {
  const input = "\tAção\u00a0coletiva  na\n escola. ";

  expect(parseAtlasMarkup(input)).toEqual([{ type: "text", value: input }]);
  expect(plainTextFromMarkup(input)).toBe("Ação coletiva na escola.");
  expect(parseAtlasMarkup("")).toEqual([]);
  expect(plainTextFromMarkup("Delimitador ) e [nota].")).toBe(
    "Delimitador ) e [nota].",
  );
});

test("a fórmula preserva TeX e a marcação à sua volta mantém a hierarquia", () => {
  const input = "[b]Lei [i]de[/i] \\( F = ma \\)[/strong] \\[x^2\\]";
  const nodes = parseAtlasMarkup(input);

  expect(nodes).toEqual([
    {
      type: "strong",
      children: [
        { type: "text", value: "Lei " },
        { type: "em", children: [{ type: "text", value: "de" }] },
        { type: "text", value: " " },
        { type: "math", tex: "F = ma", display: false },
      ],
    },
    { type: "text", value: " " },
    { type: "math", tex: "x^2", display: true },
  ]);
  expect(plainTextFromMarkup(input)).toBe("Lei de F = ma x^2");
});

test("delimitadores truncados e texto semelhante a HTML continuam literais", () => {
  const input = "antes \\( sem fim [u]teste[/u] <img>";
  expect(plainTextFromMarkup(input)).toBe("antes \\( sem fim teste <img>");
});

test("o fechamento externo corrige a pilha e ignora fechamentos sem abertura", () => {
  const nodes = parseAtlasMarkup("[b][sup]2[/b][/sup] + H[sub]2");
  expect(nodes.at(-2)).toEqual({ type: "text", value: " + H" });
  expect(nodes.at(-1)).toEqual({
    type: "sub",
    children: [{ type: "text", value: "2" }],
  });
});

test("sequências longas de delimitadores incompletos preservam o texto", () => {
  const input = "\\(".repeat(50_000);
  expect(plainTextFromMarkup(input)).toBe(input);
});

test("fórmulas de leituras antigas com barras duplicadas recuperam o LaTeX", () => {
  const input = String.raw`Teste \\(x=0\\) e calcule \\(\\frac{p}{q}\\).`;

  expect(parseAtlasMarkup(input)).toEqual([
    { type: "text", value: "Teste " },
    { type: "math", tex: "x=0", display: false },
    { type: "text", value: " e calcule " },
    { type: "math", tex: String.raw`\frac{p}{q}`, display: false },
    { type: "text", value: "." },
  ]);
});

test("uma quebra de linha antes de um parêntese continua dentro da matriz", () => {
  const tex = String.raw`\begin{aligned}a&=b\\(c+d)&=e\end{aligned}`;
  const markup = String.raw`\[${tex}\]`;

  expect(parseAtlasMarkup(markup)).toEqual([{ type: "math", tex, display: true }]);
});
