import { expect, test } from "@playwright/test";

test("abre e fecha a unidade do curso pelo teclado com animação", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/aulas/matematica");
  await page.waitForLoadState("networkidle");
  const panel = page.locator("main details").filter({ hasText: "Proporções" });
  const toggle = panel.locator("summary");
  const lesson = panel.locator('a[href="/aulas/matematica/fracoes"]');
  await panel.evaluate((node) => {
    node.setAttribute("data-test-motion", "");
    const motion = new MutationObserver(() => {
      const phase = node.getAttribute("data-folding");
      if (phase) {
        node.setAttribute("data-test-motion", phase);
      }
    });
    motion.observe(node, { attributeFilter: ["data-folding"] });
  });

  await expect(lesson).toBeVisible();
  await toggle.focus();
  await toggle.press("Enter");
  await expect(panel).toHaveAttribute("data-test-motion", "closing");
  await expect(lesson).toBeHidden();
  await expect(toggle).toBeFocused();

  await toggle.press("Space");
  await expect(panel).toHaveAttribute("data-test-motion", "opening");
  await expect(lesson).toBeVisible();
  await expect(panel).not.toHaveAttribute("data-folding");
  await expect(toggle).toBeFocused();
});

test("a unidade continua operável com movimento reduzido", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/aulas/matematica");
  await page.waitForLoadState("networkidle");
  const panel = page.locator("main details").filter({ hasText: "Proporções" });
  const toggle = panel.locator("summary");
  const lesson = panel.locator('a[href="/aulas/matematica/fracoes"]');

  await toggle.click();
  await expect(lesson).toBeHidden();
  await expect(panel).not.toHaveAttribute("data-folding");
  await toggle.focus();
  await toggle.press("Space");
  await expect(lesson).toBeVisible();
  await expect(panel).not.toHaveAttribute("data-folding");
});
