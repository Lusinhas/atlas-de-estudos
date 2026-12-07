import { expect, test } from "@playwright/test";

import { question } from "~/platform/fixtures/catalog";
import { closeBrowser, fixture } from "~/platform/hosting";

test("o material de apoio recolhe e reabre pelo teclado", async ({ page }) => {
  const site = await fixture();
  const text = "Use a tabela para comparar as quantidades.";

  try {
    const db = await site.host.getD1Database("DB", "atlas-backend");
    await db
      .prepare("UPDATE questions SET context = ? WHERE id = ?")
      .bind(JSON.stringify([{ type: "paragraph", text }]), question)
      .run();
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto(`${site.origin}/questoes/${question}`);
    const panel = page.locator(".pr-context");
    const summary = panel.locator("summary");
    const support = panel.getByText(text, { exact: true });
    await expect(support).toBeVisible();
    await page.setViewportSize({ width: 320, height: 640 });
    await expect(summary).toHaveCSS("height", "44px");
    await expect(summary).toHaveAccessibleName("Material de apoio");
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

    await summary.press("Space");
    await expect(panel).toHaveAttribute("data-test-transition", "closing");
    await expect(support).toBeHidden();
    await expect(panel).not.toHaveAttribute("open");
    await summary.press("Enter");
    await expect(panel).toHaveAttribute("data-test-transition", "opening");
    await expect(support).toBeVisible();
    await expect(panel).toHaveAttribute("open", "");
    await expect(summary).toBeFocused();

    await page.emulateMedia({ reducedMotion: "reduce" });
    await summary.press("Space");
    await expect(support).toBeHidden();
    expect(
      await panel.evaluate(
        (details) => getComputedStyle(details, "::details-content").transitionDuration,
      ),
    ).toBe("0s");
    await summary.getByText("Material de apoio", { exact: true }).click();
    await expect(support).toBeVisible();
  } finally {
    await closeBrowser(page, site);
  }
});
