import { expect, test } from "bun:test";
import { Comparison } from "@scripts/origin/compare";

const words = Array.from({ length: 80 }, (_, i) => `lição_${i}`);
words[40] = "12.75";
words[79] = "𐐀";

test("encontra a janela inteira no início e no fim de arquivos diferentes", () => {
  const body = words.join(" ");
  const comparison = new Comparison([
    { path: "b.ts", body: `antes ${body}` },
    { path: "a.ts", body: `${body} depois` },
  ]);

  comparison.inspect({ path: "antigo.ts", body: words.join("\n  ") });
  expect(comparison.report()).toEqual(["a.ts ↔ antigo.ts", "b.ts ↔ antigo.ts"]);
});

test("exige 80 tokens iguais e contíguos no mesmo arquivo", () => {
  const comparison = new Comparison([{ path: "atual.ts", body: words.join(" ") }]);

  comparison.inspect({ path: "curto.ts", body: words.slice(1).join(" ") });
  comparison.inspect({ path: "vazio.ts", body: "" });
  comparison.inspect({ path: "outro.ts", body: words.toSpliced(40, 1, "+").join(" ") });
  expect(comparison.report()).toEqual([]);
});
