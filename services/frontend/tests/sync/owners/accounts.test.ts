import { expect, test } from "bun:test";
import "fake-indexeddb/auto";
import { entries, getNote, saveAttempt, saveNote } from "~/features/sync/local";
import { writeOwner } from "~/features/sync/owner";
import { database, SessionChanged, SessionRequired } from "~/features/sync/profile";
import { prepare, sign } from "./fixture";

prepare();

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
