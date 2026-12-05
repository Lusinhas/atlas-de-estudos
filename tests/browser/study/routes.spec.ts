import { expect, test } from "@playwright/test";

import { booklet, questionId } from "./fixture";

test("renderiza o curso, a capa original e a aula diretamente pelo servidor", async ({
  page,
}, testInfo) => {
  if (testInfo.project.name === "desktop") {
    await page.setViewportSize({ width: 820, height: 900 });
  }

  const response = await page.goto("/aulas/matematica");
  expect(response?.ok()).toBe(true);
  expect(await response?.text()).toContain("/art/courses/matematica.webp");
  await expect(
    page.getByRole("heading", { name: "Matemática", exact: true }),
  ).toBeVisible();
  const art = page.locator('main img[src="/art/courses/matematica.webp"]');
  await expect(art).toBeVisible();
  await expect
    .poll(() => art.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBe(512);
  const withinHeading = await art.evaluate((image) => {
    const heading = image.closest("header")?.getBoundingClientRect();
    const bounds = image.getBoundingClientRect();

    return Boolean(
      heading && bounds.left >= heading.left && bounds.right <= heading.right,
    );
  });
  expect(withinHeading).toBe(true);
  await expect(
    page.locator('main details a[href="/aulas/matematica/fracoes"]'),
  ).toBeVisible();
});

test("abre o caderno especificado na edição, pagina e preserva o vínculo", async ({
  page,
}) => {
  const response = await page.goto(
    `/provas/banca-browser/2025?caderno=${booklet}&pagina=2`,
  );
  expect(response?.ok()).toBe(true);
  await expect(page.getByRole("heading", { name: "B", exact: true })).toBeVisible();
  const question = page.locator(`main a[href^="/questoes/${questionId(31)}"]`);
  await expect(question).toBeVisible();
  await expect(page.getByRole("link", { name: /anterior/i })).toHaveAttribute(
    "href",
    new RegExp(`caderno=${booklet}`),
  );
});
