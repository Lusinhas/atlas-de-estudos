import { expect, test } from "bun:test";
import {
  brandIcon,
  brandIcons,
  cacheable,
  readerUrl,
  versionedAsset,
} from "~/features/sync/worker/policy";

test("endereça o leitor por aula e só guarda recursos públicos da aplicação", () => {
  const origin = "https://teste.example";

  expect(readerUrl("a&b")).toBe("/caderno/sem-rede/leitor.html?aula=a%26b");
  expect(cacheable(new URL(readerUrl("a"), origin), origin)).toBe(true);

  for (const path of [
    "/api/sync/pull",
    "/sincronizar",
    "https://outro.example/app.js",
    "/styles/estudo.css",
    "/styles/../api/sync/pull",
    "/modules/chunk.css",
  ]) {
    expect(cacheable(new URL(path, origin), origin)).toBe(false);
  }
});

test("guarda as folhas e a entrada com hash de qualquer versão publicada", () => {
  const origin = "https://teste.example";

  for (const path of [
    "/styles/ui-abcdef12.css",
    "/styles/notebook-0a1b2c3d.css",
    "/modules/app-9x8y7z6w.js",
    "/modules/k2v8x9qa.js",
    "/app.css",
  ]) {
    const url = new URL(path, origin);

    expect(cacheable(url, origin)).toBe(true);
    expect(versionedAsset(url)).toBe(true);
  }
});

test("guarda o ícone personalizado que o leitor usa e nada mais da API", () => {
  const origin = "https://teste.example";
  const markup = [
    '<link rel="icon" href="/api/site/icon/ab12.png"/>',
    '<link rel="apple-touch-icon" href="/api/site/icon/ab12.png"/>',
    '<link rel="icon" href="/favicon.svg"/>',
    '<link rel="icon" href="https://outro.example/api/site/icon/x.png"/>',
    '<img src="/api/site/icon/solto.png"/>',
  ].join("");
  const icon = new URL("/api/site/icon/ab12.png", origin);

  expect(brandIcons(markup)).toEqual(["/api/site/icon/ab12.png"]);
  expect(brandIcon(icon)).toBe(true);
  expect(cacheable(icon, origin)).toBe(true);
  expect(cacheable(new URL("/api/site/icon/../site", origin), origin)).toBe(false);
  expect(cacheable(new URL("/api/site", origin), origin)).toBe(false);
});
