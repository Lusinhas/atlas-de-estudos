import { expect, test } from "bun:test";
import type { ContentBlock } from "@atlas/core";
import { renderToStaticMarkup } from "react-dom/server";

import { Material } from "../../src/ui/material";

const prompt: ContentBlock = { type: "paragraph", role: "body", text: "Justifique." };

test("the table retains column headers, formulas and each letter's own block", () => {
  const html = renderToStaticMarkup(
    <Material
      blocks={[
        {
          type: "table",
          headers: ["Substância", "Fórmula", "Ebulição (°C)"],
          rows: [["Clorometano", "CH[sub]3[/sub]Cl", "−24"]],
        },
        {
          type: "subitems",
          items: [
            { label: "a", blocks: [prompt, prompt] },
            { label: "b", blocks: [prompt] },
          ],
        },
      ]}
    />,
  );

  expect(html).toContain('<th scope="col">Fórmula</th>');
  expect(html).toContain("CH<sub>3</sub>Cl");
  expect(html).toContain('class="materialParts" data-lettered="true"');
  expect(html).toContain('<dt>a</dt><dd><p class="paragraph body">Justifique.</p><p');
  expect(html).toContain('<dt>b</dt><dd><p class="paragraph body">Justifique.</p>');
});

test("descriptive subitem labels keep their own punctuation", () => {
  const html = renderToStaticMarkup(
    <Material
      blocks={[{ type: "subitems", items: [{ label: "Texto 1", blocks: [prompt] }] }]}
    />,
  );

  expect(html).toContain('data-lettered="false"');
  expect(html).toContain("<dt>Texto 1</dt>");
});

test("somente equações independentes aceitam a quebra no conector impresso", () => {
  const render = (tex: string) =>
    renderToStaticMarkup(
      <Material blocks={[{ type: "formula", tex, display: true }]} support />,
    );
  const joined = render("p(x)=x^2-1\\quad\\text{e}\\quad q(x)=2x.");
  const single = render("p(x)=x\\quad\\text{e}\\quad x>0");

  expect(joined.match(/class="equationMember"/gu)).toHaveLength(2);
  expect(joined).toContain("<span>e</span>");
  expect(joined).toContain('encoding="application/x-tex">q(x)=2x.');
  expect(single).not.toContain("equationPair");
});
