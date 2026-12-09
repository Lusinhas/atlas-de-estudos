import { expect, test } from "@playwright/test";
import { fixture } from "~/platform/hosting";

test.describe("instalação de acesso protegido", () => {
  let site: Awaited<ReturnType<typeof fixture>>;

  test.beforeAll(async () => {
    site = await fixture(0, true, true);
  });
  test.afterAll(async () => {
    await site?.close();
  });

  test("o login anuncia cada recusa no topo sem deslocar o botão Entrar", async ({
    page,
  }) => {
    const message = "As credenciais são inválidas ou expiraram.";
    await page.goto(`${site.origin}/?conta=entrar`);
    await page.getByLabel("E-mail", { exact: true }).fill("visitante@example.test");
    await page.getByLabel("Senha", { exact: true }).fill("tentativa de acesso local");
    const submit = page.getByRole("button", { name: "Entrar", exact: true });
    await expect(submit).toBeEnabled();
    await submit.focus();
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    const position = () =>
      submit.evaluate((button) => button.getBoundingClientRect().top + scrollY);
    const card = page.locator('.toast-card[data-tone="error"]');

    for (const reducedMotion of ["no-preference", "reduce"] as const) {
      await page.emulateMedia({ reducedMotion });
      await page.locator(".identity-content").evaluate(async (panel) => {
        await Promise.allSettled(
          panel.getAnimations({ subtree: true }).map((a) => a.finished),
        );
      });
      const before = await position();
      const refused = page.waitForResponse(
        (response) => new URL(response.url()).pathname === "/api/student/login",
      );
      await submit.press("Enter");
      expect((await refused).status()).toBe(401);
      await expect(card).toBeInViewport({ ratio: 1 });
      await expect(card).toContainText(message);
      await expect(card).toHaveCSS(
        "animation-name",
        reducedMotion === "reduce" ? "none" : "toast-enter",
      );
      await expect(page.getByRole("alert").filter({ hasText: message })).toHaveCount(1);
      expect((await page.locator("body").ariaSnapshot()).split(message)).toHaveLength(
        2,
      );

      const offsets = await card.evaluate((node) => {
        const bounds = node.getBoundingClientRect();
        const bar =
          document.querySelector(".mast")?.getBoundingClientRect().bottom ?? 0;
        return [bounds.top - bar, innerWidth - bounds.right];
      });
      expect(Math.min(...offsets)).toBeGreaterThanOrEqual(0);
      expect(Math.max(...offsets)).toBeLessThanOrEqual(32);
      await expect(submit).not.toHaveAttribute("data-pressed");
      await submit.evaluate((button) =>
        Promise.allSettled(button.getAnimations().map((motion) => motion.finished)),
      );
      expect(await position()).toBeCloseTo(before, 1);
      await card.getByRole("button", { name: "Fechar aviso" }).click();
      await expect(card).toHaveCount(0);
    }
  });
});
