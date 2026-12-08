import { expect, test } from "bun:test";
import { ApiError, parse } from "~/ui/session";

function reply(body: string, status: number) {
  return new Response(body, {
    status,
    headers: { "content-type": "application/json" },
  });
}

test("returns the body of a successful response", async () => {
  expect(await parse(reply('{"items":[1]}', 200))).toEqual({ items: [1] });
});

test("reads the message and the code of the error envelope", async () => {
  const body = '{"error":{"code":"CONFLICT","message":"Outra pessoa salvou antes."}}';
  const error = await parse(reply(body, 409)).catch((caught: unknown) => caught);

  expect(error).toBeInstanceOf(ApiError);
  expect(error).toMatchObject({
    status: 409,
    code: "CONFLICT",
    message: "Outra pessoa salvou antes.",
  });
});

test("falls back to the given text when the body has no message", async () => {
  const empty = await parse(reply("{}", 500), "Tente de novo.").catch((e) => e);
  const broken = await parse(reply("<html>", 200), "Tente de novo.").catch((e) => e);

  expect(empty).toMatchObject({ status: 500, message: "Tente de novo." });
  expect(broken).toMatchObject({ status: 200, message: "Tente de novo." });
});
