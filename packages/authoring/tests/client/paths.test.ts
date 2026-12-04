import { afterEach, expect, mock, spyOn, test } from "bun:test";
import { editorFetch } from "../../src";

afterEach(() => mock.restore());

test("confines credentialed requests to an administrative endpoint", async () => {
  const fetch = spyOn(globalThis, "fetch").mockResolvedValue(new Response());
  const paths = [
    "",
    "/../public",
    "/%2e%2e/public",
    "//fora.invalid",
    "http://fora.invalid",
  ];

  for (const path of paths) {
    const outcome = editorFetch(path);

    await expect(outcome).rejects.toThrow(TypeError);
  }

  expect(fetch).not.toHaveBeenCalled();
});
