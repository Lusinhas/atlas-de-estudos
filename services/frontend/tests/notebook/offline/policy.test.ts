import { expect, spyOn, test } from "bun:test";
import {
  brandIcon,
  brandIcons,
  cacheable,
  readerUrl,
  versionedAsset,
} from "~/features/notebook/worker/policy";
import { fetchShell } from "~/features/notebook/worker/shell";
import type { Packet } from "~/features/offline/storage";
import { media, savePacket } from "~/features/offline/storage";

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

test("reúne as figuras usadas nas alternativas e remove repetições", () => {
  const image = { id: "shape", url: "/api/assets/quadrado.png", bytes: 567 };
  const packet = {
    lesson: { lesson: { id: "geometry" }, assets: [image] },
    questions: [
      {
        choices: [
          { asset: image },
          { asset: { id: "x", url: "https://example.org/x" } },
          { asset: { id: "outside", url: "/api/assets/../catalog" } },
          { asset: { id: "foreign", url: "//example.org/api/assets/image.png" } },
        ],
      },
    ],
  };

  expect(media(packet as unknown as Packet)).toEqual([
    { ...image, localUrl: image.url },
  ]);
});

test("baixa a mídia legada no endereço público atual sem a sessão editorial", async () => {
  const image = { id: "imagem", url: "/api/acervo/midia/figura.png" };
  const packet = { lesson: { lesson: {}, assets: [image] }, questions: [] };
  const transfer = spyOn(globalThis, "fetch").mockResolvedValue(
    new Response(null, { status: 404 }),
  );

  try {
    await expect(savePacket(packet as unknown as Packet)).rejects.toThrow("figura");
    const [url, options] = transfer.mock.calls[0];
    expect(url).toBe("/api/assets/media/figura.png");
    expect(options).toMatchObject({
      mode: "same-origin",
      credentials: "omit",
      redirect: "error",
      referrerPolicy: "no-referrer",
    });
  } finally {
    transfer.mockRestore();
  }
});

test("guarda só o leitor pedido sem cookies e sem dados de uma conta", async () => {
  const shell = (attributes: string, offline = "public") =>
    new Response(`<!doctype html><html lang="pt-BR" ${attributes}></html>`, {
      headers: { "x-atlas-offline": offline },
    });
  const transfer = spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(shell('data-session="none"'))
    .mockResolvedValueOnce(shell('data-student="ana" data-session="student"'))
    .mockResolvedValueOnce(shell('data-session="none"', ""));

  try {
    const kept = await fetchShell(readerUrl("geo"));

    expect(await kept?.text()).toContain('data-session="none"');
    expect(await fetchShell(readerUrl("geo"))).toBeNull();
    expect(await fetchShell(readerUrl("geo"))).toBeNull();
    expect(transfer.mock.calls[0][1]).toMatchObject({
      credentials: "omit",
      redirect: "error",
      cache: "no-store",
    });
  } finally {
    transfer.mockRestore();
  }
});
