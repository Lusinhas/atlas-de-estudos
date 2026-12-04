import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Material } from "../../src/ui/material";
import { paragraph } from "./index";

test("Unicamp 2025 Q36 keeps a lowercase reference in the option's running sentence", () => {
  const reference = {
    type: "heading",
    level: 3,
    id: "trecho",
    text: "texto 2",
  } as const;
  const end = paragraph("o altera para mostrar uma personagem em dissonância.");
  const html = renderToStaticMarkup(
    <Material
      blocks={[
        paragraph("O [i]texto 1[/i] preserva o sentido, enquanto o"),
        reference,
        end,
      ]}
      support
    />,
  );

  expect(html).toContain("<em>texto 1</em>");
  expect(html).toContain('enquanto o <span id="trecho">texto 2</span> o altera');
  expect(html).not.toContain("<h3");
});

test("a title after a completed instruction stays a heading even before lowercase verse", () => {
  const reference = { type: "heading", level: 3, text: "canto" } as const;
  const html = renderToStaticMarkup(
    <Material
      blocks={[paragraph("Leia o poema."), reference, paragraph("vem\nver")]}
      support
    />,
  );

  expect(html).toContain("<h3>canto</h3>");
  expect(html).toContain("vem\nver");
});

test("a quoted question stays with its introduction; a credited source remains an excerpt", () => {
  const opening = paragraph("Em seguida, fez-se a pergunta:");
  const command = paragraph("Leia o trecho e responda à questão:");
  const support = paragraph("Artistas não fazem arte apenas.");
  const html = renderToStaticMarkup(
    <Material
      blocks={[
        opening,
        paragraph("— A que distância do espelho?"),
        command,
        support,
        { type: "source", text: "Caderno de artes" },
      ]}
      support
    />,
  );

  expect(html).toContain('<p class="themeSubject">— A que distância do espelho?</p>');
  expect(html).not.toContain('<p class="themeSubject">Artistas');
  expect(html).toContain("responda à questão:</p><figure");
  expect(html).toContain("<blockquote><p>Artistas não fazem arte apenas.</p>");
  expect(html).toContain("Caderno de artes");
});
