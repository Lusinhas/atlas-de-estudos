import { expect, test } from "bun:test";
import {
  erase,
  isOwnerMismatch,
  pull,
  push,
  RemoteError,
} from "~/features/sync/client";
import { capture, prepare } from "./fixture";

prepare();

test("a recusa sem sessão informa o código da API", async () => {
  capture({ error: { code: "SESSION_REQUIRED", message: "Entre." } }, 401);

  const failure = await pull("", "ana").catch((error) => error);
  expect(failure).toBeInstanceOf(RemoteError);
  expect(failure).toMatchObject({ status: 401, code: "SESSION_REQUIRED" });
  expect(isOwnerMismatch(failure)).toBe(false);
});

test("a exclusão leva o cliente e a conta esperada e a recusa da conta é reconhecida", async () => {
  const calls = capture({ ok: true });

  await erase("ana");
  expect(calls[0].url).toMatch(/^\/api\/notebook\?client=[0-9a-f-]{36}$/);
  expect(calls[0].init?.method).toBe("DELETE");
  expect(new Headers(calls[0].init?.headers).get("x-atlas-student")).toBe("ana");

  capture({ error: { code: "OWNER_MISMATCH", message: "Outra conta." } }, 409);
  const refused = await push([], "ana").catch((error) => error);
  expect(refused).toMatchObject({ status: 409, code: "OWNER_MISMATCH" });
  expect(isOwnerMismatch(refused)).toBe(true);
  expect(isOwnerMismatch(new Error("OWNER_MISMATCH"))).toBe(false);
});
