import { expect, test } from "bun:test";
import { incoming, pull, push } from "~/features/sync/client";
import type { Entry } from "~/features/sync/database";
import { capture, prepare } from "./fixture";

prepare();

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
