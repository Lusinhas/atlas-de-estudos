import { expect, type Locator, test } from "@playwright/test";
import { routes } from "~/features/rendering/routes/routes";
import { hydrated } from "~/platform/browser";

test.use({ reducedMotion: "no-preference" });

test("as respostas da verificação mudam de cor com transição", async ({ page }) => {
  await page.goto(routes.exercicios);
  const start = page.getByRole("button", { name: "Iniciar verificação" });
  await hydrated(start);
  await start.click();
  const option = page
    .getByRole("group", { name: "Questão 1 de 3" })
    .locator("label")
    .first();
  const expected = {
    label: ["background-color", "color"],
    bubble: ["background-color", "border-color", "color"],
  };

  for (const [part, properties] of Object.entries(expected)) {
    const target = part === "label" ? option : option.locator(".question-bubble");
    const transition = await target.evaluate(
      (node) => getComputedStyle(node).transitionProperty,
    );

    expect(transition.split(", ")).toEqual(expect.arrayContaining(properties));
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

test("os links de estudo deixam a resposta à passagem pronta", async ({ page }) => {
  await page.goto(routes.curso);
  const other = page
    .getByRole("complementary", { name: "Sobre o curso" })
    .locator(".sheet")
    .getByRole("link", { name: /^Outros cursos de/ });
  const rest = await other.evaluate((node) => getComputedStyle(node).backgroundColor);

  await expect(other).toHaveCSS("transition-property", /background-color/);
  await other.hover();
  await expect(other).not.toHaveCSS("background-color", rest);

  await page.goto(routes.estrategia);
  const sections = page.locator(".st-trail-parts[data-open] a");

  if (await sections.first().isVisible()) {
    await expect(sections.first()).toHaveAttribute("data-invert", "");
    await expect(sections.first().locator(".st-trail-dot")).toHaveCSS(
      "transition-property",
      /background-color/,
    );
  }
});

async function bounds(locator: Locator) {
  const box = await locator.boundingBox();

  return Math.round(box?.width ?? 0);
}
