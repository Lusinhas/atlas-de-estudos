import { expect, test } from "bun:test";
import type { Packet } from "~/features/notebook/offline/storage";
import { media } from "~/features/notebook/offline/storage";
import { cacheable, readerUrl } from "~/features/notebook/worker/policy";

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
        ],
      },
    ],
  };

  expect(media(packet as unknown as Packet)).toEqual([image]);
});
