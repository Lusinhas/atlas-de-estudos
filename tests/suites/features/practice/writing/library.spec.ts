import { expect, type Locator, test } from "@playwright/test";

test("propostas e modelos usam a linha de resultado dos outros catálogos", async ({
  page,
}) => {
  await page.goto("/provas");
  const reference = await typography(page.locator(".pr-row-action").first());
  const rows = [
    ["/redacoes", "Abrir proposta"],
    ["/redacoes/modelos", "Ler modelo"],
  ];

  for (const [path, action] of rows) {
    await page.goto(path);
    const row = page
      .locator("[data-catalog-results] .pr-row")
      .filter({ hasText: action })
      .first();
    const key = row.locator(".pr-row-action");
    await expect(key).toHaveText(action);
    expect(await typography(key)).toBe(reference);

    const body = await row.locator(".pr-row-body").boundingBox();
    const box = await key.boundingBox();
    expect(box?.x).toBeGreaterThanOrEqual((body?.x ?? 0) + (body?.width ?? 0));
  }
});

test("o repertório mantém a tecla de abrir na linha do título", async ({ page }) => {
  await page.goto("/redacoes/repertorios");
  const summary = page.locator(".wr-ref > summary").first();
  const title = await summary.locator("strong").boundingBox();
  const key = await summary.locator(".wr-fold").boundingBox();

  expect(title && key).toBeTruthy();
  if (title && key) {
    expect(key.x).toBeGreaterThan(title.x + title.width);
    expect(key.y).toBeLessThan(title.y + title.height);
    expect(key.y + key.height).toBeGreaterThan(title.y);
  }
});

function typography(target: Locator) {
  return target.evaluate((node) => {
    const style = getComputedStyle(node);
    return [style.fontFamily, style.fontSize, style.fontWeight, style.color].join(" ");
  });
}
