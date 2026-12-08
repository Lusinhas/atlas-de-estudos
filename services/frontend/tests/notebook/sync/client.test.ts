import { afterEach, expect, test } from "bun:test";
import type { Entry } from "~/features/notebook/database";
import {
  erase,
  incoming,
  isOwnerMismatch,
  pull,
  push,
  RemoteError,
} from "~/features/notebook/sync/client";

const original = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = original;
});

function capture(reply: unknown, status = 200) {
  const calls: { url: string; init?: RequestInit }[] = [];

  globalThis.fetch = (async (url: string, init?: RequestInit) => {
    calls.push({ url, init });
    return new Response(JSON.stringify(reply), { status });
  }) as typeof fetch;

  return calls;
}

test("envia registros com versão base, aparelho e remoção sem conteúdo", async () => {
  const calls = capture({ applied: [], conflicts: [] });
  const row: Entry = {
    collection: "note",
    recordId: "question:77",
    value: { body: "Texto" },
    deviceId: "este",
    updatedAt: "2026-07-01T10:00:00.000Z",
    deletedAt: "2026-07-02T10:00:00.000Z",
    version: 3,
    baseVersion: 2,
    dirty: true,
  };

  await push([row, { ...row, recordId: "question:78", deletedAt: null }], "ana");

  const [{ url, init }] = calls;
  const body = JSON.parse(String(init?.body));
  const headers = new Headers(init?.headers);
  expect(url).toMatch(/^\/api\/notebook\/changes\?client=[0-9a-f-]{36}$/);
  expect(init?.method).toBe("POST");
  expect(headers.get("content-type")).toBe("application/json");
  expect(headers.get("x-atlas-student")).toBe("ana");
  expect(body.records[0]).toEqual({
    id: "note:question:77",
    collection: "note",
    payload: null,
    baseVersion: 2,
    deleted: true,
  });
  expect(body.records[1].payload.value).toEqual({ body: "Texto" });
});

test("lê páginas pelo cursor e converte os registros recebidos", async () => {
  const calls = capture({ records: [], nextCursor: null, hasMore: false });

  await pull("abc", "ana");
  expect(calls[0].url).toBe("/api/notebook/changes?limit=100&cursor=abc");
  expect(calls[0].init?.method).toBe("GET");
  expect(new Headers(calls[0].init?.headers).get("x-atlas-student")).toBe("ana");
  expect(
    incoming({
      id: "note:question:77",
      collection: "note",
      payload: null,
      version: 4,
      updatedAt: 1_780_000_000,
      deleted: true,
    }),
  ).toMatchObject({
    recordId: "question:77",
    version: 4,
    dirty: false,
    deletedAt: new Date(1_780_000_000_000).toISOString(),
  });
});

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
