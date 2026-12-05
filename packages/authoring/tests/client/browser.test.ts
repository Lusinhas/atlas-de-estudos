import { afterEach, expect, mock, spyOn, test } from "bun:test";
import { editorFetch } from "../../src";

afterEach(() => mock.restore());

test("reads the current browser cookie for each edit", async () => {
  const fetch = spyOn(globalThis, "fetch").mockResolvedValue(new Response());
  const original = Object.getOwnPropertyDescriptor(globalThis, "document");
  const headers = new Headers({ accept: "application/json" });
  const browser = { cookie: "atlas_admin_csrf=primeiro" };

  Object.defineProperty(globalThis, "document", {
    configurable: true,
    value: browser,
  });

  try {
    await editorFetch("/password", { method: "POST", headers });
    browser.cookie = "outro=x; atlas_admin_csrf=segundo";
    await editorFetch("/logout", { method: "POST", headers });

    const sent = fetch.mock.calls.map(([, init]) => new Headers(init?.headers));
    expect(sent.map((value) => value.get("x-csrf-token"))).toEqual([
      "primeiro",
      "segundo",
    ]);
    expect(sent[0]?.has("cookie")).toBe(false);
    expect(headers.has("x-csrf-token")).toBe(false);
  } finally {
    if (original) {
      Object.defineProperty(globalThis, "document", original);
    } else {
      Reflect.deleteProperty(globalThis, "document");
    }
  }
});
