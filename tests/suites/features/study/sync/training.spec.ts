import { expect } from "@playwright/test";
import { routes } from "~/features/rendering/routes/routes";
import { test } from "~/platform/hosting/site";
import { finish, loading, open } from "./remote";

test.use({ reducedMotion: "reduce" });

test("um navegador novo espera o caderno da conta antes do progresso do treino", async ({
  page,
  site,
  browser,
}) => {
  await finish(page, site);
  const fresh = await open(browser, page);

  try {
    await fresh.page.goto(`${site.origin}${routes.matematica}`);
    const head = fresh.page.locator("main .masthead");
    const meter = fresh.page.getByRole("progressbar", { name: "Seu progresso" });
    const checks = fresh.page.getByRole("checkbox", { name: /^Concluir:/ });
    const facts = fresh.page
      .getByRole("region", { name: "Medição" })
      .locator("header .meta");

    await expect(head.locator(".st-progress[data-pending]")).toBeAttached();
    await expect(head.locator(".st-resume[data-pending]")).toHaveText(loading);
    await expect(head.getByRole("link")).toHaveCount(0);
    await expect(meter).toHaveCount(0);
    await expect(checks).toHaveCount(0);
    await expect(facts.getByText(/concluídas/u)).toBeHidden();

    fresh.release();
    await expect(meter).toHaveAttribute("value", "1");
    await expect(checks).toHaveCount(1);
    await expect(checks).toBeChecked();
    await expect(facts).toContainText("1/1 concluídas");
    await expect(
      head.getByRole("link", { name: "Escolher outro treino" }),
    ).toBeVisible();
  } finally {
    await fresh.close();
  }
});
