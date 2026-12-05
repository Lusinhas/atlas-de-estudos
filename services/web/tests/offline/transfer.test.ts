import { expect, test } from "bun:test";

import { readFigure } from "../../src/data/offline/download/transfer";

const headers = { "Content-Type": "image/png" };

test("o download conserva os bytes e o tipo da figura anunciada", async () => {
  const data = new Uint8Array([1, 2, 3]);
  const response = new Response(data, { headers });
  const figure = await readFigure(response, data.length);

  expect(new Uint8Array(await figure.arrayBuffer())).toEqual(data);
  expect(figure.type).toBe("image/png");
});

test("uma figura incompleta não pode ser salva", async () => {
  const response = new Response(new Uint8Array([1, 2]), { headers });

  await expect(readFigure(response, 3)).rejects.toThrow("mudou de tamanho");
});

test("o download cancela a figura assim que ultrapassa o tamanho anunciado", async () => {
  const canceled = Promise.withResolvers<unknown>();
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(new Uint8Array([1, 2, 3]));
    },
    cancel: canceled.resolve,
  });
  const response = new Response(stream, { headers });

  await expect(readFigure(response, 2)).rejects.toThrow("mudou de tamanho");
  expect(await canceled.promise).toBeInstanceOf(Error);
});
