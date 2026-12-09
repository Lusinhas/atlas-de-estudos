import { expect } from "@playwright/test";
import { routes } from "~/features/rendering/routes/routes";
import { test } from "~/platform/hosting/site";
import { finish, loading, open } from "./remote";

test.use({ reducedMotion: "reduce" });

test("um navegador novo espera o caderno da conta antes do progresso do curso", async ({
  page,
  site,
  browser,
}) => {
  await finish(page, site);
  const fresh = await open(browser, page);

  try {
    await fresh.page.goto(`${site.origin}${routes.curso}`);
    const rail = fresh.page.getByRole("region", { name: "Seu progresso" });
    const meter = fresh.page.getByRole("progressbar", { name: "Aulas concluídas" });
    const stage = fresh.page.locator(".st-directory > summary");

    await expect(rail).toContainText(loading);
    await expect(rail).not.toContainText("%");
    await expect(meter).toHaveCount(0);
    await expect(stage).not.toContainText("concluídas");

    fresh.release();
    await expect(rail).toContainText("100%");
    await expect(rail).not.toContainText(loading);
    await expect(meter).toHaveAttribute("value", "1");
    await expect(stage).toContainText("1/1 concluídas");
    await expect(
      fresh.page.locator("main .masthead").getByRole("link", { name: "Rever o curso" }),
    ).toBeVisible();
  } finally {
    await fresh.close();
  }
});
