import { expect } from "@playwright/test";
import { editor } from "~/platform/fixtures";
import { test } from "~/platform/hosting/site";
import { accessDialog, expectOpenMotion } from "./support";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("o acesso da equipe abre na mesma janela e leva à área editorial", async ({
  page,
  site,
  hasTouch,
}) => {
  await page.goto(`${site.origin}/`);

  if (hasTouch) {
    await page.getByRole("button", { name: "Abrir menu" }).click();
  }

  await page.getByRole("button", { name: "Mais" }).click();
  await page.getByRole("link", { name: "Acesso da equipe" }).click();
  const dialog = accessDialog(page, "Acesso da equipe");
  await expect(dialog).toBeVisible();
  await expect(page).toHaveURL(`${site.origin}/?acesso=equipe`);
  await dialog.getByLabel("Usuário").fill(editor);
  await dialog.getByLabel("Senha", { exact: true }).fill(site.password);
  await dialog.getByRole("button", { name: "Entrar na área editorial" }).click();
  await expect(page).toHaveURL(`${site.origin}/admin`);
});

test("os endereços antigos abrem a janela e a página completa vale sem JavaScript", async ({
  page,
  site,
  browser,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(`${site.origin}/entrar`);
  await expect(page).toHaveURL(`${site.origin}/?acesso=entrar`);
  const dialog = accessDialog(page, "Entrar no Atlas");
  await expect(dialog).toBeVisible();
  await expectOpenMotion(dialog, true);

  const plain = await browser.newContext({ javaScriptEnabled: false });
  const offline = await plain.newPage();
  await offline.goto(`${site.origin}/?conta=entrar`);
  await expect(
    offline.getByRole("heading", { name: "Entrar no Atlas", level: 1 }),
  ).toBeVisible();
  await expect(offline.getByLabel("E-mail", { exact: true })).toBeVisible();
  await plain.close();
});
