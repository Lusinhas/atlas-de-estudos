import { expect, type Locator, test } from "@playwright/test";
import { hydrated, token } from "~/platform/browser";

test("o botão de busca e o menu lateral reagem sem deslocamento ao passar o ponteiro", async ({
  page,
  hasTouch,
}) => {
  const search = page
    .getByRole("main")
    .getByRole("button", { name: "Buscar no Atlas" });
  const lessons = page
    .getByRole("navigation", { name: "Seções de estudo" })
    .getByRole("link", { name: "Aulas" });

  for (const reducedMotion of ["no-preference", "reduce"] as const) {
    await page.emulateMedia({ reducedMotion });
    await page.goto("/busca");

    if (!hasTouch) {
      const rest = await face(search);
      await search.hover();
      await expect.poll(() => face(search)).not.toEqual(rest);
      expect((await face(search)).translate).toBe("none");

      await page.mouse.down();
      await expect
        .poll(async () => (await face(search)).translate)
        .toBe(reducedMotion === "reduce" ? "none" : "0px 1px");
      await page.mouse.move(0, 0);
      await page.mouse.up();

      const color = await lessons.evaluate((node) => getComputedStyle(node).color);
      await lessons.hover();
      await expect
        .poll(() => lessons.evaluate((node) => getComputedStyle(node).color))
        .not.toBe(color);
      await expect(lessons).toHaveCSS("translate", "none");
    }

    if (hasTouch) {
      await page.getByRole("button", { name: "Abrir menu" }).click();
    }

    await lessons.press("Enter");
    await expect(page).toHaveURL(/\/aulas$/u);

    if (hasTouch) {
      await page.getByRole("button", { name: "Abrir menu" }).click();
    }

    await expect(lessons).toHaveAttribute("aria-current", "page");
  }
});

test("os botões feitos de link mantêm a própria tinta no ponteiro e no foco", async ({
  page,
  hasTouch,
}) => {
  test.skip(hasTouch, "O ponteiro sobre o botão existe só no computador.");
  await page.goto("/redacoes/modelos/trajeto");
  const step = page.getByRole("navigation", { name: "Próximo passo" });
  const links = [
    ["Escolher uma proposta", "--accent-ink"],
    ["Ver outros modelos", "--text"],
  ];

  for (const [name, ink] of links) {
    const link = step.getByRole("link", { name });

    await link.hover();
    await expect(link).toHaveCSS("color", await token(page, ink));
    await link.focus();
    await expect(link).toHaveCSS("color", await token(page, ink));
    await page.mouse.move(0, 0);
  }
});

test("no modo de cores forçadas a alternativa marcada continua distinguível", async ({
  page,
}) => {
  await page.emulateMedia({ forcedColors: "active" });
  await page.goto("/aulas/matematica/unidades?modo=exercicios");
  const start = page.getByRole("button", { name: /Iniciar verificação/ });
  await hydrated(start);
  await start.click();
  const option = page
    .getByRole("main")
    .locator('label:has(input[type="radio"])')
    .first();
  const choice = option.locator('input[type="radio"]');
  await option.click();
  await expect(choice).toBeChecked();

  await expect(choice).toHaveCSS("appearance", "auto");
  await expect(page.locator("label:has(input:checked)").first()).toHaveCSS(
    "outline-style",
    "solid",
  );
});

function face(control: Locator) {
  return control.evaluate((node) => {
    const style = getComputedStyle(node);

    return { translate: style.translate, shadow: style.boxShadow };
  });
}
