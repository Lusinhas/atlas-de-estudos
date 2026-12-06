import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RichText } from "~/ui/content";
import { assetPath, ImageDimensions, imageDimensions, imageSource } from "~/ui/media";

test("identifica mídias públicas e preserva as imagens editoriais HTTPS", () => {
  const current = "/api/assets/media/figura.png";
  const original = "/api/acervo/midia/figura.png";
  const external = "https://publicacao.example/figura.png";

  expect(assetPath(current)).toBe(current);
  expect(assetPath(original)).toBe(current);
  expect(assetPath(external)).toBeUndefined();
  expect(imageSource(external)).toBe(external);
  expect(imageSource("/api/assets/../catalog")).toBeUndefined();
  expect(imageSource("//atlas.invalid/api/assets/figura.png")).toBeUndefined();
  expect(imageSource("https://user@publicacao.example/figura.png")).toBeUndefined();
});

test("reserva as dimensões do catálogo e mantém figuras sem medidas legíveis", () => {
  const sizes = imageDimensions([
    { key: "mapa", width: 746, height: 676 },
    { key: "grafico", width: 0, height: 400 },
  ]);
  const value = ["mapa", "grafico", "fotografia"].map((key) => ({
    type: "figure",
    asset: { key, alt: key },
  }));
  const markup = renderToStaticMarkup(
    createElement(
      ImageDimensions,
      { value: sizes },
      createElement(RichText, { value }),
    ),
  );

  expect(markup).toMatch(/<img[^>]+alt="mapa"[^>]+width="746" height="676"/);
  expect(markup).toContain('alt="grafico"');
  expect(markup).toContain('alt="fotografia"');
  expect(markup.match(/<img[^>]+width=/g)).toHaveLength(1);
});
