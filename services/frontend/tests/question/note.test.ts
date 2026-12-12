import { afterAll, beforeAll, expect, test } from "bun:test";
import { storeNote } from "~/features/questions/notes/note";
import type { Question } from "~/features/questions/reader";
import { getNote, listRecords, update } from "~/features/sync/local";
import { Browser } from "../support/browser";

const browser = new Browser("lia");
const href = "/questoes/q-1";
const question = {
  id: "q-1",
  number: 1,
  exam: {
    year: 2024,
    institution: {
      shortName: "ENEM",
    },
  },
} as unknown as Question;
const other = { ...question, id: "q-2" };

beforeAll(() => browser.install());

afterAll(() => browser.restore());

test("salvar a anotação da questão sobre uma mudança de outro aparelho guarda uma cópia", async () => {
  await storeNote(question, href, { text: "Primeira", saved: null });
  await update("note", "question:q-1", (prior) => ({
    ...prior,
    body: "Outro aparelho",
  }));
  await storeNote(question, href, { text: "Minha versão", saved: "Primeira" });

  const notes = await listRecords("note");
  const copy = notes.find((row) => row.id.startsWith("question:q-1-copia-"));

  expect(await getNote("question", "q-1")).toBe("Minha versão");
  expect(copy?.value).toMatchObject({ body: "Outro aparelho" });
});

test("salvar sobre a anotação que a página abriu não cria cópia", async () => {
  await storeNote(other, "/questoes/q-2", { text: "Aberta", saved: null });
  await storeNote(other, "/questoes/q-2", { text: "Editada", saved: "Aberta" });

  const notes = await listRecords("note");

  expect(notes.filter((row) => row.id.startsWith("question:q-2"))).toHaveLength(1);
  expect(await getNote("question", "q-2")).toBe("Editada");
});
