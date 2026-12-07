import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { fieldSets, values } from "~/features/editor/fields";
import {
  checkImage,
  IconPicker,
  iconSummary,
  iconValues,
  initialPreview,
  initialSelection,
  keptPreview,
  missingImage,
} from "~/features/editor/icons";
import { models } from "~/ui/scene";

const asset = {
  id: "a1",
  key: "media/a1.png",
  alt: "Tubo de ensaio",
  url: "/api/assets/media/a1.png",
};
const preset = { iconPreset: "flask", iconAssetId: null, iconAsset: null };
const image = { iconPreset: null, iconAssetId: "a1", iconAsset: asset };

function form(entries: Record<string, string>) {
  const data = new FormData();

  for (const [key, value] of Object.entries(entries)) {
    data.set(key, value);
  }

  return data;
}

test("o estado inicial segue o ícone gravado no registro", () => {
  expect(initialSelection(preset)).toBe("flask");
  expect(initialSelection(image)).toBe("image");
  expect(initialSelection({ iconPreset: null, iconAssetId: null })).toBe("none");
  expect(initialSelection({ iconPreset: "foguete" })).toBe("none");
  expect(initialSelection()).toBe("none");

  expect(initialPreview(image)).toEqual({ id: "a1", url: asset.url, alt: asset.alt });
  expect(initialPreview({ ...image, iconAssetId: "outro" })).toBeUndefined();
  expect(initialPreview(preset)).toBeUndefined();
});

test("um ícone predefinido mantido não envia alterações", () => {
  expect(iconValues(form({ icon: "flask" }), preset)).toEqual({});
  expect(iconValues(form({ icon: "image", iconAssetId: "a1" }), image)).toEqual({});
  expect(iconValues(form({ icon: "none" }))).toEqual({});
});

test("trocar de ícone envia o novo campo e anula o outro", () => {
  expect(iconValues(form({ icon: "globe" }), preset)).toEqual({
    iconPreset: "globe",
    iconAssetId: null,
  });
  expect(iconValues(form({ icon: "image", iconAssetId: "a2" }), preset)).toEqual({
    iconPreset: null,
    iconAssetId: "a2",
  });
  expect(iconValues(form({ icon: "temple", iconAssetId: "a1" }), image)).toEqual({
    iconPreset: "temple",
    iconAssetId: null,
  });
  expect(iconValues(form({ icon: "none", iconAssetId: "a1" }), image)).toEqual({
    iconPreset: null,
    iconAssetId: null,
  });
});

test("uma chave desconhecida vale como sem ícone e a imagem exige um envio", () => {
  expect(iconValues(form({ icon: "foguete" }), preset)).toEqual({
    iconPreset: null,
    iconAssetId: null,
  });
  expect(() => iconValues(form({ icon: "image", iconAssetId: "" }), preset)).toThrow(
    missingImage,
  );
});

test("o formulário da disciplina envia o ícone junto com os outros campos", () => {
  const original = { title: "Química", slug: "quimica", area: "natureza", ...preset };
  const data = form({
    title: "Química geral",
    slug: "quimica",
    area: "natureza",
    description: "",
    position: "",
    icon: "magnet",
  });

  expect(values(data, fieldSets.courses, original)).toEqual({
    title: "Química geral",
    iconPreset: "magnet",
    iconAssetId: null,
  });
});

test("a versão adotada conserva a prévia de uma imagem recém-enviada", () => {
  const data = form({ iconAssetUrl: asset.url, iconAssetAlt: asset.alt });

  expect(keptPreview(data, { iconAssetId: "a1", iconPreset: null })).toEqual({
    iconAsset: { id: "a1", url: asset.url, alt: asset.alt },
  });
  expect(keptPreview(data, { iconPreset: "book", iconAssetId: null })).toEqual({});
  expect(keptPreview(data, {})).toEqual({});
});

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

  expect(html).toContain("<legend>Ícone</legend>");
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
