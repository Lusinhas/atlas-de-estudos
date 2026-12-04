import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { lessonNotation } from "../../src/archive/notation";
import { completeTitle } from "../../src/archive/previews";

const key = "ampliacao--lei-dos-senos-e-circunraio";
const url = new URL("../../resources/notation.json", import.meta.url);
const entries = JSON.parse(readFileSync(url, "utf8"))[key].content as {
  path: (string | number)[];
  old: string;
}[];
const opening = entries.find(
  (edit) => edit.path[0] === 1 && edit.old.includes("Analogamente, b=AC e c=AB."),
)?.old;

test("a lei dos senos diferencia o segmento do seu comprimento", () => {
  expect(typeof opening).toBe("string");
  const stored = [{ text: "Introdução" }, { text: opening ?? "" }];
  const display = lessonNotation(key, "content", stored);

  expect(display[1]?.text).toContain("\\overline{BC}");
  expect(display[1]?.text).toContain("b=\\lvert AC\\rvert");
  expect(display[1]?.text).toContain("c=\\lvert AB\\rvert");
  expect(stored[1]?.text).toBe(opening);
  expect(lessonNotation(key, "content", display)).toBe(display);
});

test("uma edição manual e a redação idêntica de outra aula são preservadas", () => {
  const manual = [{}, { text: "Acrescente o arco antes de fazer esta conta." }];
  const other = [{}, { text: opening }];
  expect(lessonNotation(key, "content", manual)).toBe(manual);
  expect(lessonNotation("fisica--outra-aula", "content", other)).toBe(other);
});

test("a prévia de prova mantém a expressão inteira ou usa o título da aplicação", () => {
  const full = "Considere a reta \\(y=2x+1\\).";
  expect(completeTitle(full, "Reta crescente")).toBe(full);
  expect(completeTitle("Considere \\(y=2x", "Reta crescente")).toBe("Reta crescente");
  expect(completeTitle("Dada a curva \\[y=", "")).toBe("Dada a curva…");
});
