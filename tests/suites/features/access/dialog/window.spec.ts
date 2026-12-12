import { expect } from "@playwright/test";
import { learner } from "~/platform/accounts";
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
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(`${site.origin}/aulas`);
  const opener = await openFromSidebar(page, hasTouch, "Entrar");
  const dialog = accessDialog(page, "Entrar no Atlas");

  await expect(dialog).toBeVisible();
  await expect(page).toHaveURL(`${site.origin}/aulas?acesso=entrar`);
  await expect(
    dialog.getByRole("textbox", { name: "E-mail", exact: true }),
  ).toBeFocused();
  await expectOpenMotion(dialog, false);

  await dialog.getByRole("link", { name: "Criar conta" }).click();
  const enrollment = accessDialog(page, "Criar conta de estudante");
  await expect(enrollment).toBeVisible();
  await expect(page).toHaveURL(`${site.origin}/aulas?acesso=cadastro`);
  await enrollment.getByRole("link", { name: "Voltar para a entrada" }).click();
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
