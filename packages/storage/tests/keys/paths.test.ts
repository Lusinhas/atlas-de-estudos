import { expect, test } from "bun:test";
import { assetUrl, isCatalogKey, isStorageKey, storageKey } from "../../src";
import { requireCatalogKey } from "../../src/catalog";

test("public paths round trip canonical keys and preserve legacy names", () => {
  const samples = [
    ["media/Exam-1_a.svg", "/api/acervo/midia/Exam-1_a.svg"],
    ["original/2021/q.pdf", "/api/acervo/original/2021/q.pdf"],
    ["cover.png", "/api/acervo/cover.png"],
  ] as const;

  for (const [key, url] of samples) {
    expect(assetUrl(key)).toBe(url);
    expect(storageKey(url.slice("/api/acervo/".length).split("/"))).toBe(key);
  }

  expect(storageKey(["media", "a.png"])).toBe("media/a.png");
  expect(storageKey(["old", "midia", "a.png"])).toBe("old/midia/a.png");
});

test("the URL alias cannot become a distinct catalog key", () => {
  for (const key of ["media/ação.png", "media/meu mapa.png", "midia/foto.webp"]) {
    expect(() => requireCatalogKey(key)).toThrow(key);
  }

  expect(isCatalogKey("media")).toBe(true);
  expect(isCatalogKey("media/photo.png")).toBe(true);
  expect(isCatalogKey("older/midia/photo.png")).toBe(true);
  expect(isCatalogKey("midia")).toBe(false);
  expect(isCatalogKey("midia/photo.png")).toBe(false);
  expect(isStorageKey("midia/photo.png")).toBe(true);
  expect(storageKey(Array<string>(3))).toBeNull();
  expect(storageKey(["folder", "a".repeat(505)])?.length).toBe(512);
  expect(storageKey(["folder", "a".repeat(506)])).toBeNull();
});

test("invalid paths fail before a resource URL can be built", () => {
  const rejected = [
    "",
    "/media",
    "media/",
    "a//b",
    "a/./b",
    "a/../b",
    "a\\b",
    "a%2Fb",
    "a?b",
    "a#b",
    "a\n",
    "\u0000",
    "é",
    "x".repeat(513),
  ];

  for (const key of rejected) {
    expect(isStorageKey(key)).toBe(false);
    expect(storageKey(key.split("/"))).toBeNull();
    expect(() => assetUrl(key)).toThrow(TypeError);
  }

  expect(storageKey([])).toBeNull();
  expect(storageKey(["media", "folder/file"])).toBeNull();
  expect(isStorageKey("x".repeat(512))).toBe(true);
});
