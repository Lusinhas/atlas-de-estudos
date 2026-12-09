import { expect, test } from "@playwright/test";
import { notebookSite } from "~/features/notebook/account/site";
import { admit, student } from "~/platform/accounts";

test.describe.configure({ timeout: 90_000 });

test("o estado pendente do caderno tem a altura do estado vazio", async ({
  page,
  context,
}) => {
  const site = await notebookSite();

  try {
    const { token } = await student(site);
    await admit(context, site, token);

    const hydration = Promise.withResolvers<void>();
    await page.route("**/modules/app-*.js", async (route) => {
      await hydration.promise;
      await route.continue();
    });
    await page.goto(`${site.origin}/caderno`, { waitUntil: "commit" });

    const start = page.locator(".nb-start");
    await expect(start).toHaveAttribute("data-pending", "true");
    await expect(start.locator(".nb-start-wait")).toHaveCSS("position", "absolute");
    await page.evaluate(() => document.fonts.ready);
    const pending = await start.evaluate((box) => box.getBoundingClientRect().height);

    hydration.resolve();
    await expect(
      page.getByRole("heading", { name: "Nenhum registro no caderno" }),
    ).toBeVisible();
    const empty = await start.evaluate((box) => box.getBoundingClientRect().height);

    expect(Math.abs(empty - pending)).toBeLessThanOrEqual(1);
  } finally {
    await site.close();
  }
});

test("os estados vazios do caderno separam título e texto pelo mesmo espaço", async ({
  page,
  context,
}) => {
  const site = await notebookSite();

  try {
    const { token } = await student(site);
    await admit(context, site, token);

    for (const path of ["/caderno/erros", "/caderno/revisao"]) {
      await page.goto(`${site.origin}${path}`);

      const empty = page.locator(".empty").first();
      await expect(empty).toBeVisible();

      const spacing = await empty.evaluate((panel) => {
        const title = panel.querySelector(":scope > h2, :scope > h3");
        const text = title?.nextElementSibling;
        const below = text?.getBoundingClientRect().top ?? 0;
        const above = title?.getBoundingClientRect().bottom ?? 0;

        return {
          gap: Math.round(below - above),
          grid: Math.round(Number.parseFloat(getComputedStyle(panel).rowGap)),
        };
      });

      expect(spacing.gap, path).toBe(spacing.grid);
    }
  } finally {
    await site.close();
  }
});
