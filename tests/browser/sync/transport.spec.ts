import { expect, test } from "@playwright/test";
import { legacyRecord } from "../notebook/fixture";
import { testVault } from "./vault";

test("cifra o caderno e o recupera com a frase em outro navegador", async ({
  page,
  context,
  browser,
  baseURL,
}) => {
  test.setTimeout(60_000);
  const mock = testVault();
  await mock(context);
  await page.goto("/caderno");
  await page.getByText("Escrever uma anotação").click();
  await page.getByLabel("Título", { exact: true }).fill("Anotação cifrada");
  await page
    .getByLabel("Anotação", { exact: true })
    .fill("Conteúdo lido apenas no caderno.");
  await page.getByRole("button", { name: "Salvar anotação" }).click();
  await expect(page.getByRole("heading", { name: "Anotação cifrada" })).toBeVisible();
  await page
    .getByRole("main")
    .getByRole("link", { name: "Sincronizar aparelhos" })
    .click();
  await page.getByRole("button", { name: "Criar cofre de sincronização" }).click();
  await page.getByRole("button", { name: "Mostrar frase de sincronização" }).click();
  const phrase = await page.getByLabel("Frase de sincronização").inputValue();
  await page.getByRole("button", { name: "Sincronizar agora" }).click();
  await expect(page.getByText("Caderno sincronizado.", { exact: true })).toBeVisible();

  const second = await browser.newContext({ baseURL });

  try {
    await mock(second);
    const other = await second.newPage();
    await other.goto("/sincronizar");
    await other.getByLabel("Frase de sincronização").fill(phrase);
    await other.getByRole("button", { name: "Conectar com a frase" }).click();
    await other.getByRole("button", { name: "Sincronizar agora" }).click();
    await expect(
      other.getByText("Caderno sincronizado.", { exact: true }),
    ).toBeVisible();
    await other.getByRole("main").getByRole("link", { name: "Meu caderno" }).click();
    await expect(
      other.getByRole("heading", { name: "Anotação cifrada" }),
    ).toBeVisible();
    await expect(other.getByText("Conteúdo lido apenas no caderno.")).toBeVisible();
  } finally {
    await second.close();
  }
});

test("mantém isolado o dono legado após vincular e desconectar outro cofre", async ({
  context,
  page,
}) => {
  await testVault()(context);
  await page.goto("/caderno");
  await expect(page.getByRole("heading", { name: "Comece seu caderno" })).toBeVisible();
  await legacyRecord(
    page,
    "note",
    "registro-privado",
    {
      title: "Nota de outro cofre",
      text: "Conteúdo privado de um perfil legado.",
    },
    "01DO7D0C0FRELEGAD0TESTE",
  );
  await page.reload();
  await expect(page.getByRole("heading", { name: "Comece seu caderno" })).toBeVisible();
  await expect(page.getByText("Conteúdo privado de um perfil legado.")).toHaveCount(0);
  await page
    .getByRole("main")
    .getByRole("link", { name: "Sincronizar aparelhos" })
    .click();
  await page.getByRole("button", { name: "Criar cofre de sincronização" }).click();
  await expect(page.getByRole("heading", { name: "Caderno conectado" })).toBeVisible();
  await page.getByRole("button", { name: "Desconectar neste navegador" }).click();
  await page.getByRole("button", { name: "Confirmar desconexão", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Conectar seu caderno" }),
  ).toBeVisible();
  await page.getByRole("main").getByRole("link", { name: "Meu caderno" }).click();
  await expect(page.getByRole("heading", { name: "Comece seu caderno" })).toBeVisible();
  await expect(page.getByText("Conteúdo privado de um perfil legado.")).toHaveCount(0);
});
