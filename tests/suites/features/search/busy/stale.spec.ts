import { expect, test } from "@playwright/test";
import { finder } from "~/features/search/finder/field";

test("uma resposta antiga não repõe as sugestões depois de mudar a consulta", async ({
  page,
}) => {
  const earlier = Promise.withResolvers<void>();
  await page.route("**/api/search?*", async (route) => {
    const term = new URL(route.request().url()).searchParams.get("search");
    if (term === "primeira") {
      await earlier.promise;
    }

    await route.fulfill({
      json: {
        lessons: [{ id: term, title: `Aula ${term}`, courseSlug: "matematica" }],
      },
    });
  });

  try {
    await page.goto("/");
    const search = await finder(page);
    const request = page.waitForRequest((value) =>
      value.url().includes("search=primeira"),
    );
    await search.fill("primeira");
    await request;
    await search.fill("segunda");
    const current = page.getByRole("option", { name: /Aula segunda/ });
    await expect(current).toBeVisible();
    earlier.resolve();
    await search.press("ArrowDown");
    await expect(current).toHaveAttribute("aria-selected", "true");
    await expect(page.getByRole("option")).toHaveCount(1);
  } finally {
    earlier.resolve();
  }
});

test("as sugestões anteriores ficam na tela, ocupadas, enquanto a próxima consulta chega", async ({
  page,
}) => {
  const held = Promise.withResolvers<void>();
  await page.route("**/api/search?*", async (route) => {
    const term = new URL(route.request().url()).searchParams.get("search");
    if (term === "escal") {
      await held.promise;
    }

    await route.fulfill({
      json: {
        lessons: [{ id: term, title: `Aula ${term}`, courseSlug: "matematica" }],
      },
    });
  });

  try {
    await page.goto("/");
    const search = await finder(page);
    const menu = page.locator(".search-menu");
    await search.fill("esca");
    const previous = page.getByRole("option", { name: /Aula esca(?!l)/ });
    await expect(previous).toBeVisible();

    const request = page.waitForRequest((value) =>
      value.url().includes("search=escal"),
    );
    await search.press("l");
    await request;
    await expect(menu).toHaveAttribute("aria-busy", "true");
    await expect(previous).toBeVisible();
    await expect(menu.getByRole("status")).not.toHaveText("Buscando…");
    await expect(menu.getByRole("listbox")).toHaveCSS("opacity", "0.55");

    held.resolve();
    await expect(page.getByRole("option", { name: /Aula escal/ })).toBeVisible();
    await expect(menu).not.toHaveAttribute("aria-busy", "true");
    await expect(page.getByRole("option")).toHaveCount(1);
  } finally {
    held.resolve();
  }
});
