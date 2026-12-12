import { expect, test } from "@playwright/test";
import { finder } from "~/features/search/finder/field";
import { holdSearch, searched } from "./held";

test("as setas e Enter não abrem uma sugestão antiga enquanto a consulta chega", async ({
  page,
}) => {
  const held = await holdSearch(page, "escal");

  try {
    await page.goto("/");
    const search = await finder(page);
    await search.fill("esca");
    const previous = page.getByRole("option", { name: /Aula esca(?!l)/ });
    await expect(previous).toBeVisible();

    const request = searched(page, "escal");
    await search.press("l");
    await request;
    await search.press("ArrowDown");

    await expect(previous).toHaveAttribute("aria-disabled", "true");
    await expect(previous).toHaveAttribute("aria-selected", "false");
    await expect(search).not.toHaveAttribute("aria-activedescendant", /./);

    await search.press("Enter");
    await expect(page).toHaveURL(/\/busca\?busca=escal$/);
  } finally {
    held.resolve();
  }
});

test("as sugestões para começar não abrem enquanto a primeira consulta chega", async ({
  page,
}) => {
  const held = await holdSearch(page, "es");

  try {
    await page.goto("/");
    const search = await finder(page);
    await search.fill("e");
    const starter = page.getByRole("option").first();
    await expect(starter).toBeVisible();

    const request = searched(page, "es");
    await search.press("s");
    await request;
    await expect(starter).toHaveAttribute("aria-disabled", "true");
    await starter.click({ force: true });
    await search.press("ArrowDown");
    await expect(search).not.toHaveAttribute("aria-activedescendant", /./);

    held.resolve();
    await expect(page.getByRole("option", { name: /Aula es/ })).toBeVisible();
    await expect(page).toHaveURL(/\/$/);
  } finally {
    held.resolve();
  }
});
