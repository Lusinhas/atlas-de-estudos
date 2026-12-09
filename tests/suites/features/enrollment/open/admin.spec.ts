import { expect, test } from "@playwright/test";
import { enter, register } from "~/features/enrollment";
import { signInManager } from "~/platform/accounts";
import { closeBrowser, fixture } from "~/platform/hosting";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("o cadastro aberto pela administração permite entrar sem confirmar o e-mail", async ({
  page,
}) => {
  test.setTimeout(70000);
  const site = await fixture(0, false, true);
  const db = await site.host.getD1Database("DB", "atlas-backend");
  const email = `${crypto.randomUUID()}@example.test`;

  try {
    await signInManager(page, site, true);
    await page.goto(`${site.origin}/admin/politicas`);
    const refused = await page.evaluate(async () => {
      const result = await fetch("/api/admin/student-settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ registrationOpen: false }),
      });
      return { status: result.status, code: (await result.json()).error.code };
    });
    expect(refused).toEqual({ status: 403, code: "CSRF_INVALID" });
    await page.getByLabel("Permitir que estudantes criem contas").check();
    await Promise.all([
      page.waitForNavigation(),
      page.getByRole("button", { name: "Salvar configurações" }).click(),
    ]);
    await expect
      .poll(
        async () =>
          await db
            .prepare("SELECT registration_open FROM student_settings WHERE id=1")
            .first("registration_open"),
      )
      .toBe(1);
    await page.goto(`${site.origin}/conta`);
    await page.getByRole("button", { name: "Sair da conta" }).click();
    const password = crypto.randomUUID();
    await register(page, email, password);
    await expect(page.getByRole("status")).toContainText("Solicitação recebida");

    await expect(page.getByRole("button", { name: /reenviar/i })).toHaveCount(0);
    await page
      .getByRole("dialog")
      .getByRole("link", { name: "Entrar", exact: true })
      .click();
    await expect(page.getByRole("dialog", { name: "Entrar no Atlas" })).toBeVisible();
    await enter(page, email, password);
  } finally {
    await closeBrowser(page, site);
  }
});
