import type { Page } from "@playwright/test";

export async function holdSearch(page: Page, held: string) {
  const gate = Promise.withResolvers<void>();

  await page.route("**/api/search?*", async (route) => {
    const term = new URL(route.request().url()).searchParams.get("search");

    if (term === held) {
      await gate.promise;
    }

    await route.fulfill({
      json: {
        lessons: [{ id: term, title: `Aula ${term}`, courseSlug: "matematica" }],
      },
    });
  });

  return gate;
}

export function searched(page: Page, term: string) {
  return page.waitForRequest((value) => value.url().includes(`search=${term}`));
}
