import { afterAll, beforeAll, expect, spyOn, test } from "bun:test";
import "fake-indexeddb/auto";
import { readAttempt, saveAttempt, saveReason } from "~/features/notebook/local";
import { writeOwner } from "~/features/notebook/owner";

const globals = ["window", "document"] as const;
const saved = globals.map((name) => Object.getOwnPropertyDescriptor(globalThis, name));
const root = { dataset: { student: "leitura-direta" } as Record<string, string> };

beforeAll(() => {
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: new EventTarget(),
  });
  Object.defineProperty(globalThis, "document", {
    configurable: true,
    value: { documentElement: root },
  });
  writeOwner("leitura-direta");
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

test("one question's attempt and reason are read by key, without a full scan", async () => {
  await saveAttempt({ questionId: "q1", choice: "A", correct: false, title: "Q1" });
  await saveAttempt({ questionId: "q2", choice: "B", correct: true, title: "Q2" });
  await saveReason("q1", "Cálculo");
  const scan = spyOn(IDBIndex.prototype, "getAll");

  const attempt = await readAttempt("q1");

  expect(attempt).toMatchObject({ questionId: "q1", choice: "A", reason: "Cálculo" });
  expect(await readAttempt("q3")).toBeUndefined();
  expect(scan).not.toHaveBeenCalled();
  scan.mockRestore();
});
