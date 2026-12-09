import { afterAll, beforeAll, expect, test } from "bun:test";
import { onePerPage } from "~/features/home/recent";
import { describe as describeEntry } from "~/features/notebook/collection/model";
import type { Entry } from "~/features/sync/database";
import {
  draftCopies,
  draftCopy,
  entries,
  isCopy,
  saveDraft,
  update,
} from "~/features/sync/local";
import { Browser } from "../../support/browser";

const browser = new Browser("copias");
const other = "Texto do outro aparelho.";

beforeAll(() => browser.install());

afterAll(() => browser.restore());

test("a cópia de um conflito fica ligada ao rascunho e abre pela página", async () => {
  await saveDraft("espaco", "Primeira", "Escalas", "/redacoes/espaco");
  await update("essay", "espaco", (prior) => ({ ...prior, text: other }));
  await saveDraft("espaco", "Minha", "Escalas", "/redacoes/espaco", "Primeira");

  const [copy] = await draftCopies("espaco", "/redacoes/espaco");

  expect(copy?.text).toBe(other);
  expect(isCopy(copy?.id ?? "")).toBe(true);
  expect(await draftCopy("espaco", copy?.id ?? "")).toEqual(copy ?? null);
  expect(await draftCopy("espaco", "espaco-copia-inexistente")).toBeNull();
});

test("o caderno nomeia a cópia e o início não a lista", async () => {
  const rows = (await entries()).filter((row) => row.collection === "essay");
  const items = rows.map(describeEntry);
  const copy = items.find((item) => item.copy);

  expect(copy).toMatchObject({ kind: "Cópia de rascunho", title: "Escalas" });
  expect(copy?.url).toStartWith("/redacoes/espaco?copia=espaco-copia-");
  expect(onePerPage(items).map((item) => item.kind)).toEqual(["Rascunho"]);
});

test("a anotação e a resposta da mesma questão ocupam uma linha no início", () => {
  const note = record("note", "nota", "2026-12-08T11:00:00Z", {
    anchorLabel: "BL 2026, Questão 1",
    href: "/questoes/q1",
  });
  const answer = record("answer", "q1", "2026-12-08T10:00:00Z", {
    questionTitle: "Questão 1",
    href: "/questoes/q1?lista=",
  });

  const [row, ...rest] = onePerPage([note, answer].map(describeEntry));

  expect(rest).toHaveLength(0);
  expect(row).toMatchObject({ kind: "Anotação", title: "BL 2026, Questão 1" });
});

function record(
  collection: string,
  recordId: string,
  updatedAt: string,
  value: Entry["value"],
): Entry {
  return {
    collection,
    recordId,
    value,
    deviceId: "aparelho",
    updatedAt,
    deletedAt: null,
    dirty: false,
    version: 1,
  };
}
