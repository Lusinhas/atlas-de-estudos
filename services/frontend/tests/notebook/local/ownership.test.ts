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
import { writeOwner } from "~/features/notebook/owner";
import { database, SessionChanged, SessionRequired } from "~/features/notebook/profile";

const globals = ["window", "document"] as const;
const saved = globals.map((name) => Object.getOwnPropertyDescriptor(globalThis, name));
const root = { dataset: {} as Record<string, string | undefined> };

function sign(student?: string) {
  root.dataset.student = student;
  writeOwner(student ?? "");
}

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
  sign("ana");
  await saveNote("question", "77", "Anotação da Ana");
  expect(await getNote("question", "77")).toBe("Anotação da Ana");

  sign("bia");
  expect(await getNote("question", "77")).toBe("");
  await saveAttempt({ questionId: "q1", choice: "D", correct: true });
  expect((await entries()).map((row) => row.collection)).toEqual(["answer"]);

  sign();
  await saveNote("question", "77", "Anotação de visitante");
  expect(await entries()).toEqual([]);
  await expect(database()).rejects.toBeInstanceOf(SessionRequired);

  sign("ana");
  expect(await getNote("question", "77")).toBe("Anotação da Ana");
  expect((await entries()).some((row) => row.collection === "answer")).toBe(false);
});

test("a página que ficou com outra conta não lê nem grava no caderno dela", async () => {
  sign("ana");
  await saveNote("question", "88", "Anotação antes da saída");
  writeOwner("");

  await expect(database()).rejects.toBeInstanceOf(SessionChanged);
  await expect(saveNote("question", "88", "Depois da saída")).rejects.toBeInstanceOf(
    SessionChanged,
  );

  writeOwner("bia");
  await expect(
    saveAttempt({ questionId: "q2", choice: "A", correct: false }),
  ).rejects.toBeInstanceOf(SessionChanged);

  sign("ana");
  expect(await getNote("question", "88")).toBe("Anotação antes da saída");
  expect((await entries()).some((row) => row.recordId === "q2")).toBe(false);
});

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
