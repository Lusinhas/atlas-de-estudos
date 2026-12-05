import { expect, type Locator, test } from "../../inputs/browser";

test("o teclado percorre as perguntas e abre cada resposta", async ({ page }) => {
  await page.goto("/");
  const questions = page
    .locator("main details")
    .filter({ has: page.locator("summary") });
  expect(await questions.count()).toBeGreaterThanOrEqual(3);
  await expect(questions.getByText("De onde vêm as questões?")).toHaveCount(1);
  await expect(
    questions.getByText(/O acervo reúne cadernos de vestibulares/),
  ).toHaveCount(1);
  const first = questions.first().locator("summary");
  await first.focus();
  await page.keyboard.press("Shift+Tab");

  for (const question of await questions.all()) {
    const control = question.locator("summary");
    const answer = question.getByRole("paragraph", { includeHidden: true });
    await expect(answer).toBeHidden();
    await page.keyboard.press("Tab");
    await visibleFocus(control);
    await page.keyboard.press("Enter");
    await expect(answer).toBeVisible();
    await expect(control).toBeFocused();
    await page.keyboard.press("Space");
    await expect(answer).toBeHidden();
  }
});

test("todos os links do rodapé recebem foco e os destinos locais abrem", async ({
  page,
}) => {
  await page.goto("/");
  const footer = page.getByRole("contentinfo");
  const links = footer.locator("a:visible");
  const first = links.first();
  await first.focus();
  await page.keyboard.press("Shift+Tab");
  const local = new Set<string>();

  for (const link of await links.all()) {
    await page.keyboard.press("Tab");
    await visibleFocus(link);
    await link.click({ trial: true });
    const target = await link.getAttribute("href");
    expect(target).toBeTruthy();
    const url = new URL(target ?? "", page.url());

    if (url.origin === new URL(page.url()).origin) {
      local.add(url.pathname);
      const response = await page.request.get(url.href);
      expect(response.status(), url.pathname).toBe(200);
    }
  }

  expect([...local].sort()).toEqual(["/", "/aulas", "/caderno", "/sincronizar"]);
  const trigger = footer.getByRole("button", { name: "Créditos das artes" });
  await trigger.click();

  const dialog = page.getByRole("dialog", { name: "Créditos das ilustrações" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Fechar créditos" })).toBeFocused();
  await expect(
    dialog.getByRole("link", { name: /Ver coleção de Stickers/ }),
  ).toHaveAttribute("href", /flaticon\.com\/authors\/stickers/);

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

async function visibleFocus(control: Locator) {
  await expect(control).toBeFocused();
  await expect(control).toBeInViewport();
  const outline = await control.evaluate((node) => {
    const style = getComputedStyle(node);

    return (
      node.matches(":focus-visible") &&
      style.outlineStyle !== "none" &&
      parseFloat(style.outlineWidth) > 0
    );
  });
  expect(outline).toBe(true);
}
