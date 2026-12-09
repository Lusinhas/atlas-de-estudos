import { expect, test } from "@playwright/test";
import { finder } from "./field";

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
