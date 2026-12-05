import { expect, test } from "bun:test";
import { assetPath, imageSource } from "~/ui/media";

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
