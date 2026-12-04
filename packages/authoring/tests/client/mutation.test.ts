import { afterEach, expect, mock, spyOn, test } from "bun:test";
import { EditorError, mutateEditor } from "../../src";

afterEach(() => mock.restore());

test("encodes JSON and preserves runtime multipart boundaries", async () => {
  const fetch = spyOn(globalThis, "fetch").mockResolvedValue(new Response());
  const data = { title: "Filtragem da água" };
  const form = new FormData();

  form.set("alt", "Água");

  await mutateEditor("/lessons/a", "PATCH", data);
  await mutateEditor("/assets", "POST", form, {
    headers: { "content-type": "multipart/form-data" },
  });

  const json = fetch.mock.calls[0]?.[1];
  const multipart = fetch.mock.calls[1]?.[1];

  expect(json?.body).toBe(JSON.stringify(data));
  expect(new Headers(json?.headers).get("content-type")).toBe("application/json");
  expect(multipart?.body).toBe(form);
  expect(new Headers(multipart?.headers).has("content-type")).toBe(false);
});

test("preserves validation and authorization failures from the API", async () => {
  const denied = Response.json(
    { error: { message: "Sessão expirada." } },
    { status: 401 },
  );
  spyOn(globalThis, "fetch").mockResolvedValue(denied);

  const cause = await mutateEditor("/password", "POST").catch(
    (error: unknown) => error,
  );

  expect(cause).toBeInstanceOf(EditorError);
  expect(cause).toMatchObject({ status: 401, message: "Sessão expirada." });
});
