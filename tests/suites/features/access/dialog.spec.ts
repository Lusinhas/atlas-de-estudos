import { expect } from "@playwright/test";
import { learner } from "~/features/identity/fixture";
import { editor } from "~/platform/fixtures";
import { test } from "~/platform/hosting/site";
import {
  accessDialog,
  expectClosed,
  expectOpenMotion,
  fillCredentials,
  openFromSidebar,
} from "./support";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("a entrada abre numa janela sobre a página e troca de etapa sem sair dela", async ({
  page,
  site,
  hasTouch,
}) => {
  const db = await site.host.getD1Database("DB", "atlas-backend");
  await db.prepare("UPDATE student_settings SET registration_open=1 WHERE id=1").run();
  await page.goto(`${site.origin}/aulas`);
  const opener = await openFromSidebar(page, hasTouch, "Entrar");
  const dialog = accessDialog(page, "Entrar no Atlas");

  await expect(dialog).toBeVisible();
  await expect(page).toHaveURL(`${site.origin}/aulas?acesso=entrar`);
  await expect(
    dialog.getByRole("textbox", { name: "E-mail", exact: true }),
  ).toBeFocused();
  await expect(dialog.locator(".identity-mark")).toHaveCount(0);
  await expectOpenMotion(dialog, false);

  await dialog.getByRole("link", { name: "Criar conta" }).click();
  const enrollment = accessDialog(page, "Criar conta de estudante");
  await expect(enrollment).toBeVisible();
  await expect(page).toHaveURL(`${site.origin}/aulas?acesso=cadastro`);
  await enrollment.getByRole("link", { name: "Voltar para o login" }).click();
  await expect(dialog).toBeVisible();

  await page.keyboard.press("Escape");
  await expectClosed(page, dialog);
  await expect(page).toHaveURL(`${site.origin}/aulas`);
  await expect(
    hasTouch ? page.getByRole("button", { name: "Abrir menu" }) : opener,
  ).toBeFocused();
});

test("o botão Fechar, o fundo e o Voltar do navegador fecham a janela", async ({
  page,
  site,
  hasTouch,
}) => {
  await page.goto(`${site.origin}/questoes?acesso=entrar`);
  const dialog = accessDialog(page, "Entrar no Atlas");
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Fechar" }).click();
  await expectClosed(page, dialog);

  await openFromSidebar(page, hasTouch, "Entrar");
  await expect(dialog).toBeVisible();
  await page.mouse.click(4, 120);
  await expectClosed(page, dialog);

  await openFromSidebar(page, hasTouch, "Entrar");
  await expect(dialog).toBeVisible();
  await page.goBack();
  await expectClosed(page, dialog);
  await expect(page).toHaveURL(`${site.origin}/questoes`);
});

test("quem entra pela janela continua na mesma página, já com a sessão", async ({
  page,
  site,
  hasTouch,
}) => {
  const user = await learner(site);
  await page.goto(`${site.origin}/aulas`);
  await openFromSidebar(page, hasTouch, "Entrar");
  await fillCredentials(accessDialog(page), user.email, user.password);

  await expect(page.locator("html")).toHaveAttribute("data-session", "student");
  await expect(page).toHaveURL(`${site.origin}/aulas`);
});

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
