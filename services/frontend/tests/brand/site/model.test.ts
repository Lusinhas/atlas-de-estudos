import { expect, test } from "bun:test";
import { defaultSite, parseSite } from "~/ui/brand";
import { custom, icon } from "./fixture";

test("aceita a identidade configurada e volta ao padrão sem dados válidos", () => {
  expect(custom).toEqual({
    name: "Cursinho Popular da Vila",
    shortName: "Cursinho",
    icon,
    version: "7",
  });
  expect(parseSite(null)).toEqual(defaultSite);
  expect(
    parseSite({ name: "   ", shortName: "x".repeat(21), version: "sete dias" }),
  ).toEqual(defaultSite);
  expect(parseSite({ name: "  Escola Aberta  ", version: 12 })).toMatchObject({
    name: "Escola Aberta",
    shortName: "Atlas",
    version: "12",
  });
});

test("conta os caracteres do nome e recusa caracteres de controle", () => {
  const wide = "📚".repeat(60);

  expect(parseSite({ name: wide }).name).toBe(wide);
  expect(parseSite({ name: `${wide}📚` }).name).toBe(defaultSite.name);
  expect(parseSite({ name: "Atlas\u0007" }).name).toBe(defaultSite.name);
  expect(parseSite({ shortName: "Linha\nnova" }).shortName).toBe("Atlas");
});

test("só aceita ícones servidos pela API do próprio site", () => {
  for (const url of [
    "https://cdn.example/icone.png",
    "//cdn.example/icone.png",
    "/api/site/icon/../../admin",
    "/api/site/icon/a/b.png",
    "/api/assets/foto.png",
    "javascript:alert(1)",
    "/favicon.svg",
  ]) {
    expect(parseSite({ icon: { ...icon, url } }).icon).toBeNull();
  }

  expect(parseSite({ icon: { ...icon, width: 0 } }).icon).toBeNull();
  expect(parseSite({ icon: { ...icon, height: 5000 } }).icon).toBeNull();
  expect(parseSite({ icon: { ...icon, key: "" } }).icon).toBeNull();
});
