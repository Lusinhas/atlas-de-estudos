import { afterEach, expect, mock, spyOn, test } from "bun:test";

import { apiFetch } from "../src";

afterEach(() => mock.restore());

test("leaves encoded paths and query parameters intact", async () => {
  const fetch = spyOn(globalThis, "fetch").mockResolvedValue(new Response());
  const path = "/api/m%C3%ADdia/a%2Fb?url=https%3A%2F%2Ffora.invalid";

  await apiFetch(path);

  expect(fetch).toHaveBeenCalledWith(path, { mode: "same-origin" });
});

test("rejects ambiguous or external paths before sending credentials", async () => {
  const fetch = spyOn(globalThis, "fetch").mockResolvedValue(new Response());
  const paths = [
    "",
    "api/admin",
    "https://fora.invalid/api",
    "//fora.invalid/api",
    "///fora.invalid/api",
    "/\\fora.invalid/api",
    "/\n/fora.invalid/api",
    " //fora.invalid/api",
  ];
  const headers = { cookie: "session=teste" };

  for (const path of paths) {
    const response = apiFetch(path, { headers });

    await expect(response).rejects.toThrow(TypeError);
  }

  expect(fetch).not.toHaveBeenCalled();
});
