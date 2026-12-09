import { expect, spyOn, test } from "bun:test";
import "fake-indexeddb/auto";
import { read, transaction } from "~/features/sync/database";
import { listAttempts, listRecords } from "~/features/sync/local";
import { database } from "~/features/sync/profile";
import { prepare, sign } from "./fixture";

prepare();

test("consulta o progresso e as respostas pelo índice e conserva motivos", async () => {
  sign("carla");
  const db = await database();
  const base = { deviceId: "teste", updatedAt: "2026-07-01", version: 1, dirty: false };
  const fixtures = [
    { collection: "progress", recordId: "lida", value: { completed: true } },
    { collection: "progress", recordId: "removida", deletedAt: "2026-01-02" },
    { collection: "answer", recordId: "respondida", value: { correct: false } },
    { collection: "answer", recordId: "apagada", deletedAt: "2026-01-03" },
    {
      collection: "setting",
      recordId: "question-error:importada",
      value: { id: "respondida", reason: "cálculo", subjectId: "matematica" },
    },
  ];
  await transaction(db, ["records"], true, async (tx) => {
    for (const row of fixtures) {
      await read(tx.objectStore("records").add({ deletedAt: null, ...base, ...row }));
    }
  });

  const reads = spyOn(IDBIndex.prototype, "getAll");
  try {
    expect(await listRecords("progress")).toEqual([
      { id: "lida", value: { completed: true } },
    ]);
    expect(await listAttempts()).toMatchObject([
      {
        questionId: "respondida",
        correct: false,
        reason: "cálculo",
        subjectSlug: "matematica",
      },
    ]);
    expect(reads.mock.calls.map(([key]) => key)).toEqual([
      "progress",
      "answer",
      "setting",
    ]);
  } finally {
    reads.mockRestore();
  }
});
