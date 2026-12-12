import { expect } from "@playwright/test";
import { learner } from "~/platform/accounts";
import { test } from "~/platform/hosting/site";
import { accessDialog, expectClosed, fillCredentials } from "./support";

test.use({ accessRequired: true, trace: "off", video: "off", screenshot: "off" });

test("no início público, Entrar e Criar conta abrem a janela sobre a apresentação", async ({
  page,
  site,
}) => {
  await page.goto(`${site.origin}/`);
  const opener = page.getByRole("banner").getByRole("link", { name: "Entrar" });
  await opener.click();
  const dialog = accessDialog(page, "Entrar no Atlas");

  await expect(dialog).toBeVisible();
  await expect(page).toHaveURL(`${site.origin}/?acesso=entrar`);
  await expect(
    page.getByRole("region", { name: "Preparação para o vestibular" }),
  ).toBeAttached();
  await page.keyboard.press("Escape");
  await expectClosed(page, dialog);
  await expect(opener).toBeFocused();
});

test("Avançar durante a saída mantém a janela aberta e o foco no e-mail", async ({
  page,
  site,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(`${site.origin}/`);
  const opener = page.getByRole("banner").getByRole("link", { name: "Entrar" });
  await opener.click();
  const dialog = accessDialog(page, "Entrar no Atlas");
  const email = dialog.getByRole("textbox", { name: "E-mail", exact: true });
  await expect(email).toBeFocused();
  await dialog.evaluate(async (node) => {
    await Promise.allSettled(node.getAnimations().map((item) => item.finished));
    new MutationObserver((_, observer) => {
      observer.disconnect();
      for (const motion of node.getAnimations()) {
        motion.pause();
      }
    }).observe(node, { attributeFilter: ["data-closing"] });
  });

  await page.goBack();
  await expect(dialog).toHaveAttribute("data-closing", "");
  await page.goForward();
  await expect(dialog).not.toHaveAttribute("data-closing");
  await dialog.evaluate(async (node) => {
    await Promise.allSettled(node.getAnimations().map((item) => item.finished));
  });
  await expect(page).toHaveURL(`${site.origin}/?acesso=entrar`);
  await expect(email).toBeFocused();
  await page.keyboard.press("Escape");
  await expectClosed(page, dialog);
  await expect(opener).toBeFocused();
});

test("um caminho protegido abre a janela e volta ao destino depois de entrar", async ({
  page,
  site,
}) => {
  const user = await learner(site);
  await page.goto(`${site.origin}/aulas`);
  await expect(page).toHaveURL(`${site.origin}/?acesso=entrar&next=%2Faulas`);
  const dialog = accessDialog(page, "Entrar no Atlas");
  await expect(dialog).toBeVisible();

  await fillCredentials(dialog, user.email, user.password);
  await expect(page).toHaveURL(`${site.origin}/aulas`);
  await expect(page.locator("html")).toHaveAttribute("data-session", "student");
});

test("o cartão de um caminho leva o destino para a janela", async ({ page, site }) => {
  const user = await learner(site);
  await page.goto(`${site.origin}/`);
  await page
    .getByRole("region", { name: "Seções de estudo" })
    .locator('a[href^="/?conta=entrar&next="]')
    .first()
    .click();
  const dialog = accessDialog(page, "Entrar no Atlas");
  await expect(dialog).toBeVisible();
  await expect(page).toHaveURL(/\?acesso=entrar&next=%2F[a-z]+$/);

  const next = new URL(page.url()).searchParams.get("next") ?? "";
  await fillCredentials(dialog, user.email, user.password);
  await expect(page).toHaveURL(`${site.origin}${next}`);
});

test("um destino de outra origem não sai do Atlas", async ({ page, site }) => {
  const user = await learner(site);
  await page.goto(`${site.origin}/?acesso=entrar&next=//example.test/x`);
  await fillCredentials(accessDialog(page), user.email, user.password);
  await expect(page).toHaveURL(`${site.origin}/`);
});
