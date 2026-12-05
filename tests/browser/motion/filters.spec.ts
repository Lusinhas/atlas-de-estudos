import { expect, test } from "../../inputs/browser";

test("filtrar por banca mantém a capa e o formulário da página de provas", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/provas");
  await page.locator(".tabRail[data-painted]").waitFor();
  const bank = page.getByRole("link", { name: "Unesp", exact: true });
  const mounted = await page.evaluateHandle(() => ({
    cover: document.querySelector(".mast"),
    form: document.querySelector(".finder"),
  }));
  const loads: string[] = [];
  page.on("request", (request) => {
    if (request.isNavigationRequest()) {
      loads.push(request.url());
    }
  });

  await bank.click();
  await expect(bank).toHaveAttribute("aria-current", "true");
  await expect(page).toHaveURL(/instituicoes=unesp/);
  await expect(page.locator("html")).not.toHaveAttribute("data-slide");
  await expect(page.locator(".routeView")).toHaveCSS("animation-name", "none");
  await expect(page.getByRole("main")).toHaveCSS("view-transition-name", "none");
  expect(
    await mounted.evaluate(
      ({ cover, form }) => cover?.isConnected && form?.isConnected,
    ),
  ).toBe(true);
  expect(loads).toEqual([]);

  await page.goBack();
  await expect(bank).not.toHaveAttribute("aria-current");
  await expect(page.locator("html")).not.toHaveAttribute("data-slide");
  await mounted.dispose();
});
