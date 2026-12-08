import { afterAll, beforeAll, expect, test } from "bun:test";
import {
  getDraft,
  listRecords,
  mergeText,
  saveDraft,
  type Texts,
  update,
} from "~/features/notebook/local";
import { Browser } from "../../support/browser";

const browser = new Browser("elis");
const long = "Texto longo escrito no aparelho A com três parágrafos.";

beforeAll(() => browser.install());

afterAll(() => browser.restore());

test("o rascunho aberto antes da troca recebe o texto da conta", () => {
  const opened = mergeText({ text: "", saved: null }, long);

  expect(opened).toMatchObject({ text: long, saved: long, conflict: false });
  expect(mergeText({ text: "Oi", saved: "Oi" }, long)).toMatchObject({ text: long });
});

test("uma mudança remota não apaga o que a pessoa está escrevendo", () => {
  const typing: Texts = { text: "Minha versão", saved: "Base" };

  expect(mergeText(typing, "Outro aparelho")).toEqual({ ...typing, conflict: true });
  expect(mergeText(typing, "Base")).toBe(typing);
  expect(mergeText(typing, "Minha versão")).toMatchObject({ saved: "Minha versão" });
});

test("salvar sobre um texto que mudou em outro aparelho guarda uma cópia", async () => {
  await saveDraft("convocacao", "Primeira versão", "Convocação");
  await update("essay", "convocacao", (prior) => ({ ...prior, text: long }));
  await saveDraft("convocacao", "Oi", "Convocação", "", "Primeira versão");

  const drafts = await listRecords("essay");
  const copy = drafts.find((row) => row.id.startsWith("convocacao-copia-"));

  expect(await getDraft("convocacao")).toBe("Oi");
  expect(drafts).toHaveLength(2);
  expect(copy?.value).toMatchObject({
    text: long,
    title: "Convocação (outro aparelho)",
  });
  expect(copy?.value.essayId).toBeUndefined();
});

test("salvar sobre o texto que a página abriu não cria cópia", async () => {
  await saveDraft("carta", "Aberto", "Carta");
  await saveDraft("carta", "Editado", "Carta", "", "Aberto");

  const drafts = await listRecords("essay");

  expect(drafts.filter((row) => row.id.startsWith("carta"))).toHaveLength(1);
  expect(drafts.find((row) => row.id === "carta")?.value).not.toHaveProperty("body");
});
