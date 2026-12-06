import { expect, test } from "@playwright/test";
import { signIn, studentSite } from "~/features/identity/fixture";
import { closeBrowser } from "~/platform/hosting";

test("a conta identifica pelo nome, conserva o e-mail de acesso e permite remover o nome", async ({
  page,
}) => {
  const site = await studentSite();
  try {
    await signIn(page, site.origin, site.first);
    await expect(page.getByRole("heading", { name: "Entrar" })).toHaveCount(0);
    await page.goto(`${site.origin}/conta`);
    const profile = page.getByRole("region", { name: "Perfil" });
    const form = page
      .locator("details")
      .filter({ has: page.locator("[name=username]") });
    const field = form.getByRole("textbox", { name: "Nome de usuário" });
    await form.locator("summary").click();
    await field.fill("Ana_42");
    await form.getByRole("button", { name: "Salvar nome de usuário" }).click();
    await expect(form.getByRole("status")).toHaveText("Nome de usuário salvo.");
    await expect(profile).toContainText(site.first.email);
    const notice = page.locator(".toast-card", { hasText: "Nome de usuário salvo." });
    await page.getByRole("button", { name: "Cadastrar passkey" }).press("Enter");
    const dialog = page.getByRole("dialog", { name: "Configurar passkey" });
    await expect(dialog.locator(".toast-card")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(notice).toBeVisible();
    await field.fill("Ana_43");
    await expect(form.getByRole("status")).toHaveCount(0);

    await page.reload();
    await expect(profile).toContainText("Ana_42");
    await form.locator("summary").click();
    await expect(field).toHaveValue("Ana_42");
    await field.fill("");
    await form.getByRole("button", { name: "Salvar nome de usuário" }).click();
    await expect(form.getByRole("status")).toHaveText("Nome de usuário removido.");
    await page.reload();
    await expect(profile).toContainText(site.first.email);
    await expect(profile).not.toContainText("Ana_42");
  } finally {
    await site.close();
  }
});

test("os formulários da conta expandem e recolhem pelo teclado", async ({ page }) => {
  const site = await studentSite();

  try {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await signIn(page, site.origin, site.first);
    await expect(page.getByRole("heading", { name: "Minha conta" })).toBeVisible();

    for (const name of ["username", "currentPassword"]) {
      const field = page.locator(`input[name="${name}"]`);
      const panel = page.locator("details").filter({ has: field });
      const summary = panel.locator("summary");
      await panel.evaluate((details) => {
        details.addEventListener("transitionrun", (event) => {
          if (
            event instanceof TransitionEvent &&
            event.propertyName === "--panel-opacity"
          ) {
            details.setAttribute(
              "data-test-transition",
              details.hasAttribute("open") ? "opening" : "closing",
            );
          }
        });
      });

      await summary.press("Enter");
      await expect(panel).toHaveAttribute("data-test-transition", "opening");
      await expect(field).toBeVisible();
      expect(
        await panel.evaluate(
          (details) =>
            getComputedStyle(details, "::details-content").transitionProperty,
        ),
      ).toContain("grid-template-rows");
      await panel.evaluate(async (details) => {
        const animations = details.getAnimations({ subtree: true });
        await Promise.all(animations.map((animation) => animation.finished));
      });
      const form = panel.locator("form");
      await expect(form).toHaveCSS("border-radius", "0px");
      await expect(summary).toHaveCSS("border-radius", "10px");
      const save = form.getByRole("button", { name: /^Salvar/ });
      await save.focus();
      const fit = await save.evaluate((button) => {
        const wrapper = button.closest(".disclosure-content");
        const form = button.closest("form");
        if (!wrapper || !form) {
          throw new Error("O botão Salvar precisa estar dentro da seção expansível.");
        }

        const frame = wrapper.getBoundingClientRect();
        const bounds = button.getBoundingClientRect();
        const css = getComputedStyle(button);
        const outline = parseFloat(css.outlineWidth) + parseFloat(css.outlineOffset);

        return {
          divider: Math.abs(frame.width - form.getBoundingClientRect().width) < 1,
          focus:
            css.outlineStyle === "solid" &&
            bounds.left - frame.left >= outline &&
            frame.bottom - bounds.bottom >= outline,
        };
      });
      expect(fit).toEqual({ divider: true, focus: true });

      await summary.press("Space");
      await expect(summary).toBeFocused();
      await page.keyboard.press("Tab");
      expect(
        await panel.evaluate((details) => details.contains(document.activeElement)),
      ).toBe(false);
      await expect(panel).toHaveAttribute("data-test-transition", "closing");
      await expect(field).toBeHidden();
    }

    await page.emulateMedia({ reducedMotion: "reduce" });
    const username = page.locator('input[name="username"]');
    const panel = page.locator("details").filter({ has: username });
    await panel.locator("summary").press("Enter");
    await expect(username).toBeVisible();
    expect(
      await panel.evaluate(
        (details) => getComputedStyle(details, "::details-content").transitionDuration,
      ),
    ).toBe("0s");
  } finally {
    await closeBrowser(page, site);
  }
});
