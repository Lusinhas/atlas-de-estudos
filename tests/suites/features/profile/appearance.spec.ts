import { expect, test } from "@playwright/test";
import { enter, studentSite } from "~/features/identity/fixture";
import { closeBrowser } from "~/platform/hosting";

test.use({ trace: "off", screenshot: "off", video: "off" });

test("a aparência da conta troca o tema e pausa as animações neste aparelho", async ({
  page,
}) => {
  const site = await studentSite();
  const root = page.locator("html");

  try {
    await enter(page, site.origin, site.first);
    await page.goto(`${site.origin}/conta/aparencia`);
    const themes = page.getByRole("radiogroup", { name: "Tema da interface" });
    await themes.getByRole("radio", { name: "Escuro" }).check();
    await expect(root).toHaveAttribute("data-theme", "dark");
    const cookies = await page.context().cookies(site.origin);
    expect(cookies.find((cookie) => cookie.name === "atlas_theme")?.value).toBe("dark");

    await page.reload();
    await expect(themes.getByRole("radio", { name: "Escuro" })).toBeChecked();
    await themes.getByRole("radio", { name: "Sistema" }).check();
    await expect(root).not.toHaveAttribute("data-theme");

    const toggle = page.getByRole("button", { name: "Pausar animações" });
    const width = await toggle.evaluate((node) => node.getBoundingClientRect().width);
    await toggle.click();
    await expect(root).toHaveAttribute("data-motion", "paused");
    const resume = page.getByRole("button", { name: "Retomar animações" });
    await expect(resume).toBeVisible();
    expect(await resume.evaluate((node) => node.getBoundingClientRect().width)).toBe(
      width,
    );
    await resume.click();
    await expect(root).toHaveAttribute("data-motion", "running");
  } finally {
    await closeBrowser(page, site);
  }
});
