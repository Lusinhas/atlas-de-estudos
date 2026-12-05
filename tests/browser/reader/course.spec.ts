import { expect, test } from "../../inputs/browser";

test("cartões de disciplina e treino respondem ao foco e à pressão", async ({
  page,
  isMobile,
}) => {
  for (const [path, destination] of [
    ["/aulas", "/aulas/territorio"],
    ["/treinos", "/treinos/cartografia"],
  ] as const) {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    const card = page.getByRole("main").locator(`a[href="${destination}"]`).first();
    await card.scrollIntoViewIfNeeded();
    await page.keyboard.press("Tab");
    const offset = () =>
      card.evaluate((node) => {
        const parent = node.parentElement;

        if (!parent) {
          throw new Error("O cartão saiu da lista.");
        }

        return node.getBoundingClientRect().top - parent.getBoundingClientRect().top;
      });
    const resting = await offset();
    await card.focus();
    await expect(card).toBeFocused();
    await expect.poll(offset).toBeLessThan(resting);

    if (!isMobile) {
      await card.hover();
      await page.mouse.down();
      await expect.poll(offset).toBeGreaterThan(resting);
      await page.mouse.move(0, 0);
      await page.mouse.up();
    }

    await page.emulateMedia({ reducedMotion: "reduce" });
    await card.focus();
    await expect.poll(offset).toBeCloseTo(resting, 1);
    await card.press("Enter");
    await expect(page).toHaveURL((url) => url.pathname === destination);
  }
});

test("a etapa abre e recolhe a sequência pelo teclado", async ({ page }) => {
  await page.goto("/aulas/territorio?etapa=ler-um-mapa");
  const stage = page.locator("details").filter({ hasText: "Ler um mapa" }).first();
  const summary = stage.locator("summary").first();
  const lesson = stage.getByRole("link", { name: /Escala dos mapas/ });

  await expect(lesson).toBeVisible();
  await summary.press("Space");
  await expect(lesson).toBeHidden();
  await summary.press("Enter");
  await expect(lesson).toBeVisible();
  await expect(summary).toBeFocused();
  const training = stage.locator('a[href="/treinos/territorio?etapa=ler-um-mapa"]');
  await expect(training).toBeVisible();
});
