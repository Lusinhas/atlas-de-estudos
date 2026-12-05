import { afterEach, expect, mock, spyOn, test } from "bun:test";
import { downloadPart } from "../../src";
import { lesson } from "./fixture";

afterEach(() => mock.restore());

test("passes the authenticated part stream through unread", async () => {
  const response = new Response("pacote", {
    headers: { "content-type": "Application/GZip; version=1" },
  });
  const fetch = spyOn(globalThis, "fetch").mockResolvedValue(response);

  const archive = await downloadPart(lesson, {
    headers: { cookie: "sessao=a" },
  });
  const [path, options] = fetch.mock.calls[0] ?? [];

  expect(archive).toBe(response);
  expect(archive.bodyUsed).toBe(false);
  expect(path).toBe(lesson.url);
  expect(new Headers(options?.headers).get("cookie")).toBe("sessao=a");
});

test("preserves a stale plan error and permits retries", async () => {
  const message = "O acervo foi atualizado. Gere um novo plano.";
  const problem = Response.json({ error: { message } }, { status: 409 });
  const fetch = spyOn(globalThis, "fetch").mockResolvedValueOnce(problem);

  await expect(downloadPart(lesson)).rejects.toMatchObject({
    status: 409,
    message,
  });

  const restored = new Response("novo", {
    headers: { "content-type": "application/gzip" },
  });
  fetch.mockResolvedValueOnce(restored);

  expect(await downloadPart(lesson)).toBe(restored);
});

test("rejects a login page and a changed destination", async () => {
  const cancel = mock(() => undefined);
  const stream = new ReadableStream({ cancel });
  const fetch = spyOn(globalThis, "fetch").mockResolvedValue(new Response(stream));

  await expect(downloadPart(lesson)).rejects.toThrow("Tente baixá-la novamente");
  await expect(
    downloadPart({ ...lesson, url: "https://fora.invalid/" }),
  ).rejects.toThrow("Gere o plano novamente");

  expect(fetch).toHaveBeenCalledTimes(1);
  expect(cancel).toHaveBeenCalledTimes(1);
});
