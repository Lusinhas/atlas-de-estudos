import { artworkTest, expect, test } from "../../inputs/browser";

import { layout, luminance, photograph } from "./index";

test("a navegação tem foco visível, abas contrastantes e busca por teclado", async ({
  page,
}, info) => {
  await page.goto("/");
  await page.emulateMedia({ reducedMotion: "reduce" });
  const links = page.getByRole("navigation", { name: "Seções de estudo" });
  await expect(links.getByRole("link")).toHaveCount(6);
  const active = links.getByRole("link", { name: "Início" });
  await expect(active).toHaveAttribute("aria-current", "page");
  await links.locator(".tabRail[data-painted]").waitFor();
  const marker = active.locator(".tabMark");
  await expect(marker).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(marker).toHaveCSS("transition-duration", "0s");
  await expect(active).toHaveCSS("text-decoration-line", "none");
  const bounds = await active.boundingBox();
  expect(bounds?.height).toBeGreaterThanOrEqual(32);
  const color = await active
    .locator(".tabMirror")
    .evaluate((label) => getComputedStyle(label).color);
  expect(1.05 / (luminance(color) + 0.05)).toBeGreaterThanOrEqual(4.5);
  await layout(page);
  await photograph(page, info, "Página inicial");

  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Ir para o conteúdo" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();

  await page.keyboard.press("Control+k");
  const input = page.getByRole("combobox", { name: "Buscar em todo o Atlas" });
  await expect(input).toBeFocused();
  await input.fill("escala");
  await input.press("Enter");
  await page.getByRole("link", { name: /Escala dos mapas/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Escala dos mapas");
  await expect(links.getByRole("link", { name: "Aulas" })).toHaveAttribute(
    "aria-current",
    "page",
  );

  await layout(page);
  await photograph(page, info, "Leitura");
});

artworkTest("a página inicial carrega a ilustração principal", async ({ page }) => {
  await page.goto("/");
  const poster = page.locator(".posterSheet img.art");
  await expect(poster).toBeVisible();
  await expect
    .poll(() => poster.evaluate((image) => (image as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0);
});

test("as perguntas frequentes abrem e fecham pelo teclado", async ({ page }) => {
  await page.goto("/");
  const control = page
    .locator("summary")
    .filter({ hasText: "De onde vêm as questões?" });
  const answer = page.getByText(/O acervo reúne cadernos de vestibulares/);

  await expect(answer).toBeHidden();
  await control.focus();
  await page.keyboard.press("Enter");
  await expect(answer).toBeVisible();
  await page.keyboard.press("Space");
  await expect(answer).toBeHidden();
});

test("as páginas mantêm a largura de leitura após redimensionar", async ({
  page,
}, info) => {
  const original = info.project.use.viewport;
  const compact = info.project.name === "mobile" ? 320 : 800;
  const paths = ["/aulas", "/treinos", "/redacoes", "/provas", "/caderno", "/admin"];

  for (const path of paths) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await layout(page);
    await page.setViewportSize({ width: compact, height: 800 });
    await layout(page);

    if (original) {
      await page.setViewportSize(original);
    }
  }
});
