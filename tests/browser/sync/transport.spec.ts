import { expect, test } from "@playwright/test";

import { priorRewriteNote, writeNote } from "../notebook/fixture";
import { questionId } from "../study/fixture";
import { connect, createVault, synchronize } from "./vault";

test("cifra o caderno e o recupera com a frase em outro navegador", async ({
  page,
  browser,
  baseURL,
}) => {
  test.setTimeout(60_000);
  const note = "Conteúdo lido apenas no caderno.";
  await page.goto(`/questoes/${questionId(1)}`);
  await writeNote(page, note);
  const send = page.waitForRequest(
    (request) =>
      new URL(request.url()).pathname === "/api/sync/push" &&
      request.method() === "POST",
  );
  await createVault(page);
  await page.getByRole("button", { name: "Mostrar frase de sincronização" }).click();
  const secret = page.getByLabel("Frase de sincronização", { exact: true });
  const phrase = (await secret.textContent())?.trim() ?? "";
  expect(phrase).toMatch(/^ATLAS1/);

  await synchronize(page);
  const request = await send;
  expect(request.headers().authorization).toMatch(/^Bearer [\w-]{43}$/);
  expect(request.postData()).not.toContain(note);
  expect(request.postDataJSON()).toMatchObject({
    records: expect.arrayContaining([
      expect.objectContaining({
        collection: "note",
        ciphertext: expect.stringMatching(/^[\w-]+$/),
      }),
    ]),
  });

  const second = await browser.newContext({ baseURL });

  try {
    const other = await second.newPage();
    await connect(other, phrase);
    await synchronize(other);
    await other.goto("/caderno");
    await expect(other.getByText(note)).toBeVisible();
  } finally {
    await second.close();
  }
});

test("mantém isolado o dono legado depois de vincular e desconectar outro cofre", async ({
  page,
}) => {
  await page.goto("/caderno");
  await expect(page.getByRole("heading", { name: "Comece seu caderno" })).toBeVisible();
  const privateNote = "Conteúdo privado de um perfil legado.";
  await priorRewriteNote(page, "01D07D0C0FRE1EGAD0TESTE", {
    title: "Nota de outro cofre",
    text: privateNote,
  });
  await page.reload();
  await expect(page.getByText(privateNote)).toHaveCount(0);

  await createVault(page);
  await page.getByText("Gerenciar vínculo e cofre", { exact: true }).click();
  await page.getByRole("button", { name: "Desconectar este aparelho" }).click();
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "Desconectar este aparelho" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Conectar seu caderno" }),
  ).toBeVisible();
  await page.goto("/caderno");
  await expect(page.getByText(privateNote)).toHaveCount(0);

  await page.goto("/sincronizar");
  const recovered = page
    .locator("article, .paper")
    .filter({
      has: page.getByRole("heading", { name: /Caderno recuperado/ }),
    })
    .filter({
      has: page.getByRole("button", { name: "Abrir caderno local" }),
    })
    .last();
  await recovered.getByRole("button", { name: "Abrir caderno local" }).click();
  await expect(page.getByText("Caderno local aberto.", { exact: true })).toBeVisible();
  await page.goto("/caderno");
  await expect(page.getByText(privateNote)).toBeVisible();
});
