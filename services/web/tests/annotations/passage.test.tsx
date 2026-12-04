import { expect, test } from "bun:test";
import type { ContentBlock } from "@atlas/core";
import { renderToStaticMarkup } from "react-dom/server";

import { Material } from "../../src/ui/material";
import { sonnet } from "./index";

function render(blocks: ContentBlock[]) {
  return renderToStaticMarkup(<Material blocks={blocks} support />);
}

test("the Unesp sonnet keeps its instructions, 14 lines, credit and three linked notes", () => {
  const html = render(sonnet);
  const stanzas = Array.from(html.matchAll(/<p data-lines="true">(.*?)<\/p>/gs));

  expect(html).toContain('<p class="readingLead">Para responder às questões de');
  expect(html).toContain("<strong>01</strong> a <strong>05</strong>");
  expect(stanzas.map((match) => match[1]?.split("\n").length)).toEqual([4, 4, 3, 3]);
  expect(html).toContain("<em>A poesia dos inconfidentes</em>");
  expect(html.indexOf("<figcaption>")).toBeLessThan(html.indexOf("vocabularyNotes"));
  expect(html.match(/<dt /g)).toHaveLength(3);

  for (const [i, word] of ["proceloso", "porfia", "fereza"].entries()) {
    const ref = new RegExp(
      `href="#([^"]+)" role="doc-noteref" aria-label="Nota ${i + 1}, ${word}"`,
    );
    const id = ref.exec(html)?.[1];

    expect(id).toBeDefined();
    expect(html).toContain(`<dt id="${id}"`);
    expect(html).toContain(`${word}:</span></dt>`);
  }
});

test("repeated passages scope targets locally and keep Unicode marks, markup and URLs", () => {
  const excerpt: ContentBlock[] = [
    {
      type: "quote",
      text: "Vi [i]neblina[/i]¹. A área era de 10 m² e havia névoa[sup]2[/sup].",
    },
    { type: "source", text: "Arquivo", url: "https://example.org/fonte" },
    {
      type: "paragraph",
      role: "note",
      text: "[sup]1[/sup] [i]neblina:[/i] bruma.\n² névoa: nevoeiro.",
    },
  ];
  const html = render([...excerpt, ...excerpt]);
  const targets = Array.from(html.matchAll(/<dt id="([^"]+)"/g), (match) => match[1]);

  expect(targets).toHaveLength(4);
  expect(new Set(targets).size).toBe(4);
  expect(html.match(/role="doc-noteref"/g)).toHaveLength(4);
  expect(html).toContain("10 m²");
  expect(html).toContain("<em>neblina</em>:</span></dt>");
  expect(html).toContain('href="https://example.org/fonte"');
});

test("dates, ordinary headings, numeric scales and unmatched notes stay as printed", () => {
  const html = render([
    { type: "heading", level: 3, text: "Escalas em 2027" },
    { type: "quote", text: "Distância no mapa: 3 cm. Área: 4 cm[sup]2[/sup]." },
    { type: "paragraph", role: "note", text: "¹ Escala: 1:1000." },
    { type: "paragraph", role: "note", text: "² 2027: período de referência." },
    { type: "paragraph", role: "body", text: "1. Faça a leitura." },
  ]);

  expect(html).toContain("<h3>Escalas em 2027</h3>");
  expect(html).toContain("1:1000.");
  expect(html).toContain("² 2027");
  expect(html).toContain("cm<sup>2</sup>");
  expect(html).not.toContain("vocabularyNotes");
  expect(html).not.toContain("doc-noteref");
});
