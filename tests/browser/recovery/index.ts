import type { Page } from "@playwright/test";

export const courseApi = "**/api/cursos/territorio";
export const library = "/aulas?area=humanas";

export async function enterCourse(page: Page) {
  await page.goto(library);
  await page.locator('a[href="/aulas/territorio"]').first().click();
}

export function courseTitle(page: Page) {
  return page
    .getByRole("heading", { name: "Território", exact: true, level: 1 })
    .first();
}
