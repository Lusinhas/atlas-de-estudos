import { expect, spyOn, test } from "bun:test";
import type { Packet } from "~/features/offline/storage";
import { media, savePacket } from "~/features/offline/storage";
import { readerUrl } from "~/features/sync/worker/policy";
import { fetchShell } from "~/features/sync/worker/shell";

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
