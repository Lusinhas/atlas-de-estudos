import { afterAll, beforeAll, expect, spyOn, test } from "bun:test";
import "fake-indexeddb/auto";
import { read, transaction } from "~/features/notebook/database";
import {
  entries,
  getNote,
  listAttempts,
  listRecords,
  saveAttempt,
  saveNote,
} from "~/features/notebook/local";
import { database, SessionRequired } from "~/features/notebook/profile";

const globals = ["window", "document"] as const;
const saved = globals.map((name) => Object.getOwnPropertyDescriptor(globalThis, name));
const root = { dataset: {} as Record<string, string | undefined> };

beforeAll(() => {
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: new EventTarget(),
  });
  Object.defineProperty(globalThis, "document", {
    configurable: true,
    value: { documentElement: root },
  });
});

afterAll(() => {
  globals.forEach((name, index) => {
    const original = saved[index];

    if (original) {
      Object.defineProperty(globalThis, name, original);
    } else {
      Reflect.deleteProperty(globalThis, name);
    }
  });
});

test("cada conta abre o próprio caderno e sem conta nada é gravado", async () => {
  root.dataset.student = "ana";
  await saveNote("question", "77", "Anotação da Ana");
  expect(await getNote("question", "77")).toBe("Anotação da Ana");

  root.dataset.student = "bia";
  expect(await getNote("question", "77")).toBe("");
  await saveAttempt({ questionId: "q1", choice: "D", correct: true });
  expect((await entries()).map((row) => row.collection)).toEqual(["answer"]);

  root.dataset.student = undefined;
  await saveNote("question", "77", "Anotação de visitante");
  expect(await entries()).toEqual([]);
  await expect(database()).rejects.toBeInstanceOf(SessionRequired);

  root.dataset.student = "ana";
  expect(await getNote("question", "77")).toBe("Anotação da Ana");
  expect((await entries()).some((row) => row.collection === "answer")).toBe(false);
});

test("consulta o progresso e as respostas pelo índice e conserva motivos", async () => {
  root.dataset.student = "carla";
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
