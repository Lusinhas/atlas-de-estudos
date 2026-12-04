import { expect, test } from "bun:test";
import type { ContentBlock } from "@atlas/core";
import { renderToStaticMarkup } from "react-dom/server";

import { PromptReading } from "../../src/pages/writing/support";
import { source } from "./index";

test("a table and image keep their own credit and accessible content", () => {
  const blocks: ContentBlock[] = [
    {
      type: "table",
      caption: "Famílias por estado",
      headers: ["Estado", "Famílias"],
      rows: [["AM", "100"]],
    },
    source("Ministério Público Federal"),
    source("Consulta em 2022"),
    {
      type: "figure",
      layout: "full",
      asset: { key: "media/mapa.png", alt: "Mapa do Brasil" },
    },
    source("Ilustração do acervo"),
  ];
  const html = renderToStaticMarkup(<PromptReading blocks={blocks} assets={{}} />);

  expect(html.match(/class="promptSupport"/g)).toHaveLength(2);
  expect(html).toContain("<caption>Famílias por estado</caption>");
  expect(html).toContain('alt="Mapa do Brasil"');
  expect(html.indexOf("Ministério Público")).toBeLessThan(html.indexOf("Consulta"));
  expect(html.indexOf("Consulta")).toBeLessThan(html.indexOf("Mapa do Brasil"));
  expect(html).toContain("Ilustração do acervo");
});

test("poems embedded in numbered Fuvest sections keep their lines and source", () => {
  const blocks: ContentBlock[] = [
    {
      type: "subitems",
      items: [
        {
          label: "Texto 1",
          blocks: [
            { type: "quote", text: "Primeiro verso\nSegundo verso" },
            source("Poeta"),
          ],
        },
      ],
    },
  ];
  const html = renderToStaticMarkup(<PromptReading blocks={blocks} assets={{}} />);

  expect(html).toContain("<dt>Texto 1</dt>");
  expect(html).toContain(
    '<blockquote><p data-lines="true">Primeiro verso\nSegundo verso</p></blockquote>',
  );
  expect(html).toContain('<figcaption><p class="citation">Poeta</p></figcaption>');
});
