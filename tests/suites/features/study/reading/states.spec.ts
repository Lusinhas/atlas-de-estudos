import { expect, type Locator, test } from "@playwright/test";
import { routes } from "~/features/rendering/routes";

test.use({ reducedMotion: "no-preference" });

test("as respostas da verificação mudam de cor com transição", async ({ page }) => {
  await page.goto(routes.exercicios);
  await page.getByRole("button", { name: "Iniciar verificação" }).click();
  const option = page
    .getByRole("group", { name: "Questão 1" })
    .locator("label")
    .first();

  for (const pseudo of [undefined, "::before"]) {
    const transition = await option.evaluate(
      (node, element) => getComputedStyle(node, element).transitionProperty,
      pseudo,
    );

    expect(transition.split(", ")).toEqual(
      expect.arrayContaining(["background-color", "border-color", "color"]),
    );
  }
});

test("a resolução troca o rótulo sem mudar a largura do resumo", async ({ page }) => {
  await page.goto(routes.exemplos);
  const open = page.getByText("Ver resolução e resposta", { exact: true });
  const close = page.getByText("Recolher resolução", { exact: true });
  const summary = page.locator(".st-summary > summary").first();
  const width = await bounds(summary);

  await expect(close).toBeHidden();
  await open.click();
  await expect(close).toBeVisible();
  await expect(open).toBeHidden();
  expect(await bounds(summary)).toBe(width);
  await expect(close).toHaveCSS("transition-property", /opacity/);
});

test("os links de estudo deixam o sublinhado pronto antes da passagem", async ({
  page,
}) => {
  await page.goto(routes.curso);
  const other = page.getByRole("link", { name: /^Outros cursos de/ });

  await expect(other).toHaveCSS("text-decoration-line", "underline");
  await expect(other).toHaveCSS("text-decoration-color", "rgba(0, 0, 0, 0)");
  await other.hover();
  await expect(other).not.toHaveCSS("text-decoration-color", "rgba(0, 0, 0, 0)");

  await page.goto(routes.estrategia);
  const outline = page.getByRole("navigation", { name: "Nesta estratégia" });
  const entry = outline.getByRole("link").first();

  if (await outline.isVisible()) {
    await expect(entry).toHaveAttribute("data-invert", "");
    await expect(entry.locator("small")).toHaveCSS("transition-property", /color/);
  }
});

async function bounds(locator: Locator) {
  const box = await locator.boundingBox();

  return Math.round(box?.width ?? 0);
}
