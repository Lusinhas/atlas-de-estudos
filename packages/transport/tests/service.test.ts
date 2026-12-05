import { expect, mock, test } from "bun:test";

import { fetchService } from "../src/service";

test("delivers SSR requests to the binding and preserves its response", async () => {
  const response = new Response("conteúdo", { status: 201 });
  const fetch = mock(async (_url: string, _options: RequestInit) => response);
  const path = "/api/admin/artigos?id=5";
  const options: RequestInit = {
    method: "PATCH",
    body: "texto",
    headers: { cookie: "session=teste" },
    signal: new AbortController().signal,
  };

  const result = await fetchService({ fetch }, path, options);

  expect(result).toBe(response);
  expect(fetch).toHaveBeenCalledWith(`https://atlas-vivo-api.internal${path}`, {
    ...options,
    redirect: "manual",
  });
});

test("keeps forwarded cookies inside the binding across redirects", async () => {
  const target = "https://fora.invalid";
  const redirect = Response.redirect(target, 307);
  const fetch = mock(async (_url: string, options: RequestInit) => {
    expect(options.redirect).toBe("manual");

    return redirect;
  });
  const options: RequestInit = {
    headers: { cookie: "session=teste" },
    redirect: "follow",
  };

  const response = await fetchService({ fetch }, "/api/redirecionar", options);

  expect(fetch).toHaveBeenCalledTimes(1);
  expect(response.status).toBe(307);
  expect(response.headers.get("location")).toBe(new URL(target).href);
});

test("rejects redirects and cancels their bodies when requested", async () => {
  for (const status of [301, 302, 303, 307, 308]) {
    const cancel = mock(() => {});
    const body = new ReadableStream({ cancel });
    const redirect = new Response(body, { status, headers: { location: "/api" } });
    const fetch = mock(async () => redirect);

    const result = fetchService({ fetch }, "/api/anterior", { redirect: "error" });

    await expect(result).rejects.toBeInstanceOf(TypeError);
    expect(cancel).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledTimes(1);
  }
});

test("reports the redirect even if cancelling its body fails", async () => {
  const cancel = mock(() => Promise.reject(new Error("Cancel failed")));
  const body = new ReadableStream({ cancel });
  const redirect = new Response(body, { status: 302 });
  const fetch = mock(async () => redirect);

  const result = fetchService({ fetch }, "/api/anterior", { redirect: "error" });

  await expect(result).rejects.toBeInstanceOf(TypeError);
  expect(cancel).toHaveBeenCalledTimes(1);
});

test("allows a cache validation response with redirect errors enabled", async () => {
  const cached = new Response(null, { status: 304 });
  const fetch = mock(async () => cached);

  const result = await fetchService({ fetch }, "/api/catalogo", { redirect: "error" });

  expect(result).toBe(cached);
});
