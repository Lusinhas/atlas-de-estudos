import { expect, test } from "@playwright/test";
import { signIn, studentSite } from "~/platform/accounts";
import { closeBrowser } from "~/platform/hosting";
import { expectDisclosure } from "./disclosure";

test("os formulários da conta expandem e recolhem pelo teclado", async ({ page }) => {
  const site = await studentSite();

  try {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await signIn(page, site.origin, site.first);
    await expect(page.getByRole("heading", { name: "Perfil", level: 1 })).toBeVisible();

    for (const [path, name] of [
      ["/conta", "username"],
      ["/conta/seguranca", "currentPassword"],
    ]) {
      await page.goto(`${site.origin}${path}`);
      await expectDisclosure(page, name);
    }

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`${site.origin}/conta`);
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
