import { expect, spyOn, test } from "bun:test";
import { cacheable, readerUrl } from "~/features/notebook/worker/policy";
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
  ]) {
    expect(cacheable(new URL(path, origin), origin)).toBe(false);
  }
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
