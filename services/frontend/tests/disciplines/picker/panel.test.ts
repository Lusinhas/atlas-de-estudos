import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { checkImage, IconPicker, iconSummary } from "~/features/editor/icons";
import { models } from "~/ui/scene";
import { asset, image, preset } from "./fixture";

test("o resumo do ícone nomeia a escolha em português", () => {
  expect(iconSummary(preset)).toBe("Frasco de laboratório");
  expect(iconSummary(image)).toBe("Imagem própria");
  expect(iconSummary({})).toBe("Sem ícone");
});

test("o envio da imagem pede descrição, arquivo e um formato aceito", () => {
  const png = new File([new Uint8Array(8)], "icone.png", { type: "image/png" });
  const svg = new File(["<svg/>"], "icone.svg", { type: "image/svg+xml" });
  const large = new File([new Uint8Array(8 * 1024 * 1024 + 1)], "grande.webp", {
    type: "image/webp",
  });

  expect(checkImage(" ", png)?.field).toBe("alt");
  expect(checkImage("Tubo", undefined)?.field).toBe("file");
  expect(checkImage("Tubo", svg)?.field).toBe("file");
  expect(checkImage("Tubo", large)?.field).toBe("file");
  expect(checkImage("Tubo", png)).toBeUndefined();
});

test("o seletor oferece os objetos 3D, a imagem própria e a opção sem ícone", () => {
  const html = renderToStaticMarkup(
    createElement(IconPicker, { record: preset, resource: "courses", token: "t" }),
  );
  const radios = html.match(/type="radio" name="icon"/g) ?? [];

  expect(html).toContain(">Ícone</legend>");
  expect(radios).toHaveLength(models.length + 2);
  expect(html).toContain('name="icon" checked="" value="flask"');
  expect(html).toContain('value="image"');
  expect(html).toContain('value="none"');
  expect(html.match(/data-still=""/g)).toHaveLength(models.length);
  expect(html).toContain("Sem ícone, o site mostra o ícone da categoria.");
  expect(html).toContain('<input type="hidden" name="iconAssetId" value=""/>');
});

test("uma imagem própria gravada abre com a prévia e o formulário de envio", () => {
  const html = renderToStaticMarkup(
    createElement(IconPicker, { record: image, resource: "areas", token: "t" }),
  );

  expect(html).toContain('name="icon" checked="" value="image"');
  expect(html).toContain(`<img src="${asset.url}" alt="${asset.alt}"/>`);
  expect(html).toContain("Imagem atual do ícone.");
  expect(html).toContain("Texto alternativo");
  expect(html).toContain('accept="image/png,image/jpeg,image/webp"');
  expect(html).toContain('<input type="hidden" name="iconAssetId" value="a1"/>');
  expect(html).toContain("Sem ícone, o site mostra o ícone neutro do Atlas.");
});
