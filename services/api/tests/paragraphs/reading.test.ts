import { expect, test } from "bun:test";

import { ParagraphReading } from "../../src/archive/paragraphs";
import { paragraph, reading } from "./index";

test("aplica os limites registrados sem mudar a pontuação nem as outras omissões", async () => {
  const text = "Art. 1º Texto [...]. [...] Art. 3º Outra disposição.";
  const reader = await reading(
    text,
    text.lastIndexOf("[...]"),
    text.indexOf("Art. 3º"),
  );
  const original = { context: [paragraph(text)] };
  const result = await reader.document(original);

  expect(result.context).toEqual([
    paragraph("Art. 1º Texto [...]."),
    paragraph("[...]"),
    paragraph("Art. 3º Outra disposição."),
  ]);
  expect(await reader.document(result)).toEqual(result);
  expect(original.context[0]?.text).toBe(text);
});

test("preserva revisão da mesma extensão e registros fora da prova", async () => {
  const text = "Primeiro parágrafo. Segundo parágrafo.";
  const reader = await reading(text, text.indexOf("Segundo"));
  const edited = { statement: [paragraph(text.replace("Primeiro", "Setembro"))] };

  expect(await reader.document(edited)).toEqual(edited);
  expect(ParagraphReading.forSource("outro")).toBeUndefined();
});

test("preserva a ênfase e atribui o crédito à última parte da citação", async () => {
  const text = "[i]Um verso. Outra passagem.[/i]";
  const reader = await reading(text, text.indexOf("Outra"));
  const original = { type: "quote", text, attribution: "Poeta", source: "Livro" };
  const section = { type: "subitems", items: [{ label: "a", blocks: [original] }] };
  const result = await reader.document({ statement: [section] });

  expect(result.statement).toEqual([
    {
      type: "subitems",
      items: [
        {
          label: "a",
          blocks: [
            { type: "quote", text: "[i]Um verso.[/i]" },
            { ...original, text: "[i]Outra passagem.[/i]" },
          ],
        },
      ],
    },
  ]);
});

test("mantém texto matemático inteiro e ignora outros tipos de bloco", async () => {
  const text = "Antes \\(a + b\\). Depois.";
  const reader = await reading(text, text.indexOf("+"));
  const original = {
    content: [
      paragraph(text),
      { type: "source", text },
      { type: "formula", tex: text },
    ],
  };

  expect(await reader.document(original)).toEqual(original);
});
