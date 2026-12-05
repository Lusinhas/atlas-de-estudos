import { afterEach, expect, mock, spyOn, test } from "bun:test";
import { editorFetch, editorRequest } from "../../src";

afterEach(() => mock.restore());

test("reads the catalog with the current SSR cookie and signal", async () => {
  const response = new Response("acervo");
  const fetch = spyOn(globalThis, "fetch").mockResolvedValue(response);
  const request = new Request("https://atlas.invalid/admin", {
    headers: { cookie: "atlas_admin_session=ana", "x-extra": "privado" },
  });

  const result = await editorFetch("lessons?page=4", editorRequest(request));
  const [url, init] = fetch.mock.calls[0] ?? [];
  const headers = new Headers(init?.headers);

  expect(result).toBe(response);
  expect(url).toBe("/api/admin/lessons?page=4");
  expect(init?.signal).toBe(request.signal);
  expect(headers.get("cookie")).toBe("atlas_admin_session=ana");
  expect(headers.has("x-extra")).toBe(false);
  expect(headers.has("x-csrf-token")).toBe(false);
});

test("isolates concurrent SSR mutations and subsequent anonymous calls", async () => {
  const fetch = spyOn(globalThis, "fetch").mockResolvedValue(new Response());
  const sessions = ["ana", "bia", ""].map((id) => {
    const request = new Request("https://atlas.invalid/admin", {
      headers: id
        ? {
            origin: "https://atlas.invalid",
            cookie: `atlas_admin_session=${id}; atlas_admin_csrf=${id}`,
          }
        : undefined,
    });

    return editorFetch("/logout", {
      ...editorRequest(request),
      method: "POST",
    });
  });

  await Promise.all(sessions);
  const headers = fetch.mock.calls.map(([, init]) => new Headers(init?.headers));

  expect(headers.map((value) => value.get("x-csrf-token"))).toEqual([
    "ana",
    "bia",
    null,
  ]);
  expect(headers[0]?.get("origin")).toBe("https://atlas.invalid");
  expect(headers[2]?.has("cookie")).toBe(false);
});
