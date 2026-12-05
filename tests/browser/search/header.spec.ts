import { expect, test } from "../../inputs/browser";

import { openSearch } from "./index";

test("as sugestões aparecem sob a barra e levam à aula pelo teclado", async ({
  page,
}) => {
  const { field, sections, initialPosition, options } = await openSearch(page);
  await field.fill("escala");
  const lesson = options.getByRole("option", { name: /Escala dos mapas/i });
  await expect(lesson).toBeVisible();
  await expect(field).toHaveAttribute("aria-expanded", "true");

  const input = await field.boundingBox();
  const list = await options.boundingBox();
  expect(list?.y).toBeGreaterThanOrEqual((input?.y ?? 0) + (input?.height ?? 0));
  expect((list?.x ?? 0) + (list?.width ?? 0)).toBeLessThanOrEqual(
    page.viewportSize()?.width ?? 0,
  );
  expect((await sections.boundingBox())?.y).toBe(initialPosition?.y);

  await field.press("ArrowDown");
  await expect(lesson).toHaveAttribute("aria-selected", "true");
  await expect(field).toBeFocused();
  await field.press("Enter");
  await expect(page).toHaveURL(/\/aulas\/territorio\/escala$/);
  await expect(options).toBeHidden();
});

test("a busca reúne aulas e redações e deixa abrir a proposta pelo título", async ({
  page,
}) => {
  const { field, options } = await openSearch(page);
  await field.fill("mapas");
  const essay = options.getByRole("option", { name: /Mapas da memória/i });
  await expect(
    options.getByRole("option", { name: /Escala dos mapas/i }),
  ).toBeVisible();
  await expect(essay).toBeVisible();

  await field.press("Escape");
  await expect(options).toBeHidden();
  await expect(field).toHaveAttribute("aria-expanded", "false");

  await field.click();
  await essay.click();
  await expect(page).toHaveURL(/\/redacoes\/211523d0-8587-47fc-ab9a-d312d4f69a0b$/);
  await expect(
    page.getByRole("heading", { name: "Mapas da memória", level: 1 }),
  ).toBeVisible();
});

test("uma busca sem sugestões ainda permite consultar o acervo completo", async ({
  page,
}) => {
  const { field, options } = await openSearch(page);
  await expect(options.getByRole("option").first()).toBeVisible();
  await field.fill("zzzxwqqfc");

  const form = page.getByRole("search");
  await expect(form.getByRole("status")).toContainText(/nenhuma sugestão/i);
  await expect(options.getByRole("option")).toHaveCount(0);
  await form.getByRole("link", { name: "Ver todos os resultados" }).click();
  await expect(page).toHaveURL(/\/busca\?busca=zzzxwqqfc$/);
  await expect(page.getByRole("main").getByRole("status")).toContainText(
    "Nenhum resultado",
  );
});

test("o nome da prova e o ano encontram a questão mesmo fora do enunciado", async ({
  page,
}) => {
  const { field, options } = await openSearch(page);
  await field.fill("unesp 2027");
  const question = options.getByRole("option", { name: /Qual medida expressa/i });
  await expect(question).toBeVisible();
  await question.click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Questão 1");
});
