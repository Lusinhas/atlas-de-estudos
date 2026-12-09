import { expect, test } from "bun:test";
import { fieldSets, values } from "~/features/editor/fields";
import {
  iconValues,
  initialPreview,
  initialSelection,
  keptPreview,
  missingImage,
} from "~/features/editor/icons";
import { asset, form, image, preset } from "./fixture";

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
