import { afterEach, expect, mock, spyOn, test } from "bun:test";

import { apiFetch } from "../src";

afterEach(() => mock.restore());

test("sends a relative URL with the caller's body, headers and signal", async () => {
  const path = "/api/caderno?pagina=3&nome=Ana%20Lima";
  const response = new Response("conflito", { status: 409 });
  const fetch = spyOn(globalThis, "fetch").mockResolvedValue(response);
  const options: RequestInit = {
    method: "PUT",
    body: "rascunho",
    headers: new Headers({ authorization: "Bearer teste" }),
    signal: new AbortController().signal,
    credentials: "include",
    mode: "cors",
  };

  const result = await apiFetch(path, options);

  expect(result).toBe(response);
  expect(fetch).toHaveBeenCalledWith(path, { ...options, mode: "same-origin" });
  expect(options.mode).toBe("cors");
});

test("propagates cancellation before starting a request", async () => {
  const fetch = spyOn(globalThis, "fetch").mockResolvedValue(new Response());
  const controller = new AbortController();
  const reason = new Error("navegação cancelada");

  controller.abort(reason);

  const result = apiFetch("/api/busca", { signal: controller.signal });

  await expect(result).rejects.toBe(reason);
  expect(fetch).not.toHaveBeenCalled();
});
