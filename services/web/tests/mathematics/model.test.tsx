import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Strips } from "../../src/pages/learn/study/math/model";

test("equivalent strips share a caption and pair each fraction with its description", () => {
  const model = {
    selected: 3,
    total: 4,
    caption: "Três quartos.",
    equivalent: { selected: 6, total: 8, caption: "Seis oitavos." },
  };
  const html = renderToStaticMarkup(<Strips model={model} />);

  expect(html).toContain("<figcaption>Frações equivalentes</figcaption>");
  expect(html).toContain("<mfrac><mn>3</mn><mn>4</mn></mfrac>");
  expect(html).toContain("<mfrac><mn>6</mn><mn>8</mn></mfrac>");
  expect(html).toMatch(/Três quartos\.<\/dd><dt class="fractionValue">/);
  expect(html).toContain('class="fractionLegend">Seis oitavos.</dd>');
  expect(html.match(/class="fractionCell"/g)).toHaveLength(12);
  expect(html.match(/data-filled="true"/g)).toHaveLength(9);
  expect(html).not.toContain("fractionExplanation");
});

test("one explanation follows both tracks of the canonical quarters-to-eighths model", () => {
  const model = {
    selected: 3,
    total: 4,
    caption: "3 de 4 partes iguais estão pintadas.",
    equivalent: {
      selected: 6,
      total: 8,
      caption: "6 de 8 partes iguais. A pintura termina no mesmo lugar.",
    },
  };
  const html = renderToStaticMarkup(<Strips model={model} />);

  expect(html).toContain('</dl><p class="fractionExplanation">');
  expect(html).toContain("Cada quarto vale dois oitavos.");
  expect(html).toContain("A área azul é a mesma nas duas barras.");
  expect(html).toContain(`aria-label="${model.caption}"`);
  expect(html).toContain(`aria-label="${model.equivalent.caption}"`);
  expect(html).not.toContain('class="fractionLegend"');
  expect(html).not.toContain("data-wide");
  expect(html).not.toContain('class="fractionPaint"');
});

test("an edited caption stays attached to its track with its full text", () => {
  const caption = "3 de 4 partes iguais estão pintadas. Compare com a régua.";
  const other = "6 de 8 partes iguais. A pintura termina no mesmo lugar.";
  const html = renderToStaticMarkup(
    <Strips
      model={{
        selected: 3,
        total: 4,
        caption,
        equivalent: { selected: 6, total: 8, caption: other },
      }}
    />,
  );

  expect(html).toContain(`class="fractionLegend">${caption}</dd>`);
  expect(html).toContain(`class="fractionLegend">${other}</dd>`);
  expect(html).not.toContain("fractionExplanation");
});

test("empty and whole strips use their actual endpoints without an equivalence label", () => {
  const model = {
    selected: 0,
    total: 8,
    caption: "Nenhuma parte.",
    equivalent: { selected: 4, total: 4, caption: "A barra inteira." },
  };
  const html = renderToStaticMarkup(<Strips model={model} />);

  expect(html).not.toContain("<figcaption>");
  expect(html.match(/data-filled="false"/g)).toHaveLength(8);
  expect(html.match(/data-filled="true"/g)).toHaveLength(4);
});

test("a single large denominator needs only one track and one fill element", () => {
  const html = renderToStaticMarkup(
    <Strips model={{ selected: 250_000, total: 1_000_000, caption: "Um quarto." }} />,
  );

  expect(html).toContain('style="width:25%"');
  expect(html).toContain('class="fractionRows" data-wide="true"');
  expect(html).toContain(
    '<figure class="fractionStrips" aria-label="Modelo de frações">',
  );
  expect(html.match(/class="fractionBar"/g)).toHaveLength(1);
  expect(html.match(/class="fractionPaint"/g)).toHaveLength(1);
  expect(html).not.toContain('class="fractionCell"');
  expect(html).not.toContain("<figcaption>");
});
