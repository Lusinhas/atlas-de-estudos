import { expect, test } from "../../inputs/browser";

import { lesson } from "../study";

test("a verificação retoma uma falha temporária pelo teclado", async ({ page }) => {
  const requests = "**/api/afericoes/*";
  const error = { error: { code: "TEMPORARY" } };
  await page.route(requests, (request) =>
    request.fulfill({ status: 503, json: error }),
  );
  await page.goto(`${lesson}?modo=exercicios`);

  const panel = page.locator("#verificacao");
  const retry = panel.getByRole("button", { name: "Tentar novamente" });
  await expect(panel.getByRole("alert")).toBeVisible();
  await expect(retry).toBeVisible();
  const initial = await retry.evaluate(dimensions);
  await page.unroute(requests);

  const waiting = Promise.withResolvers<void>();
  await page.route(requests, async (request) => {
    await waiting.promise;
    await request.continue();
  });
  await retry.focus();
  await retry.press("Enter");

  const busy = panel.locator('button[aria-busy="true"]');

  try {
    await expect(busy).toBeFocused();
    await expect(busy).toBeDisabled();
    const active = await busy.evaluate(dimensions);
    expect(active).toEqual(initial);
  } finally {
    waiting.resolve();
  }

  const start = panel.getByRole("button", { name: "Iniciar verificação" });
  await expect(start).toBeVisible();
  await start.click();
  await expect(panel.getByRole("group", { name: "Questão 1 de 3" })).toBeVisible();
});

test("uma aula sem verificação informa a ausência ao estudante", async ({ page }) => {
  const missing = { error: { code: "NO_ASSESSMENT" } };
  await page.route("**/api/afericoes/*", (request) =>
    request.fulfill({ status: 404, json: missing }),
  );
  await page.goto(`${lesson}?modo=exercicios`);

  const panel = page.locator("#verificacao");
  await expect(panel.getByRole("status")).toContainText("não tem uma verificação");
  await expect(panel.getByRole("button", { name: "Tentar novamente" })).toHaveCount(0);
});

function dimensions(element: Element) {
  const style = getComputedStyle(element);

  return [style.width, style.height];
}
