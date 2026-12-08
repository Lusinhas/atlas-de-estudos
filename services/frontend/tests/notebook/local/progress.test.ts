import { afterAll, beforeAll, expect, test } from "bun:test";
import { IDBFactory } from "fake-indexeddb";
import { describe } from "~/features/notebook/collection/model";
import { entries, setComplete } from "~/features/notebook/local";
import { writeOwner } from "~/features/notebook/owner";
import { database } from "~/features/notebook/profile";

const globals = ["window", "document", "indexedDB"] as const;
const saved = globals.map((name) => Object.getOwnPropertyDescriptor(globalThis, name));
const root = { dataset: { student: "bia" } as Record<string, string | undefined> };

beforeAll(() => {
  const values = {
    window: new EventTarget(),
    document: { documentElement: root },
    indexedDB: new IDBFactory(),
  };

  for (const [name, value] of Object.entries(values)) {
    Object.defineProperty(globalThis, name, { configurable: true, value });
  }

  writeOwner("bia");
});

afterAll(async () => {
  writeOwner("");
  await database().catch(() => undefined);

  globals.forEach((name, index) => {
    const original = saved[index];

    if (original) {
      Object.defineProperty(globalThis, name, original);
    } else {
      Reflect.deleteProperty(globalThis, name);
    }
  });
});

test("a atividade concluída no treino guarda o tipo e o caderno o nomeia", async () => {
  const fields = { activity: "question" };
  await setComplete("training", "q3", true, "Questão 3", "/treinos/matematica", fields);

  const [row] = await entries();

  expect(row.recordId).toBe("training:q3");
  expect(row.value).toMatchObject({
    trainingId: "q3",
    activity: "question",
    completed: true,
    title: "Questão 3",
    href: "/treinos/matematica",
  });
  expect(describe(row).kind).toBe("Questão respondida");
});
