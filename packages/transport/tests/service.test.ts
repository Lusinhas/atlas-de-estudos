import { expect, mock, test } from "bun:test";
import { boundApiFetch } from "../src";

test("encaminha cookie e signal pelo binding em renderização", async () => {
  const response = new Response(null, { status: 304 });
  const fetch = mock(async () => response);
  const options = {
    headers: { Cookie: "atlas_admin_session=test" },
    redirect: "error",
    signal: new AbortController().signal,
  } satisfies RequestInit;

  expect(await boundApiFetch({ fetch }, "/api/admin/me", options)).toBe(response);
  expect(fetch).toHaveBeenCalledWith("https://atlas-vivo-api.internal/api/admin/me", {
    ...options,
    redirect: "manual",
  });
});

test("normaliza somente o erro de transcrição para o consumidor legado", async () => {
  const problem = { code: "TRANSCRIPTION_PENDING", message: "Em conferência." };
  const headers = { "X-Request-Id": "1", "Content-Length": "100" };
  const fetch = async () => Response.json({ error: problem }, { status: 409, headers });
  const legacy = await boundApiFetch({ fetch }, "/api/questoes/id");

  expect(legacy.status).toBe(409);
  expect(legacy.headers.get("X-Request-Id")).toBe("1");
  expect(legacy.headers.has("Content-Length")).toBe(false);
  expect(await legacy.json()).toEqual({
    error: { ...problem, code: "PENDING_TRANSCRIPTION" },
  });

  const canonical = await boundApiFetch({ fetch }, "/api/questions/id");

  expect(await canonical.json()).toEqual({ error: problem });
});

test("preserva a rejeição de redirect mesmo se a limpeza do corpo falhar", async () => {
  const cancel = mock(async () => {
    throw new Error("Corpo já encerrado.");
  });
  const body = new ReadableStream({ cancel });
  const fetch = mock(async () => new Response(body, { status: 307 }));

  await expect(
    boundApiFetch({ fetch }, "/api/admin/me", { redirect: "error" }),
  ).rejects.toThrow(TypeError);

  expect(fetch).toHaveBeenCalledTimes(1);
  expect(cancel).toHaveBeenCalledTimes(1);
});
