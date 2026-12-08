import { expect, type Page } from "@playwright/test";
import { following } from "./lessons";

export async function complete(page: Page) {
  await page.getByRole("button", { name: /^Concluir (aula|sem verificar)$/ }).click();
  await expect(
    page.getByRole("button", { name: "Concluída", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
}

export async function advance(page: Page) {
  await complete(page);
  await page
    .getByRole("link", { name: /^Próxima aula/ })
    .first()
    .click();
  await expect(page).toHaveURL(new RegExp(`${following}$`));
}

export function surprise(page: Page) {
  return page.getByRole("heading", { level: 1, name: "Treino surpresa" });
}

export async function answer(page: Page, values: number[]) {
  for (const [index, value] of values.entries()) {
    const group = page.getByRole("group", { name: `Questão ${index + 1}` });
    await group.getByRole("radio", { name: new RegExp(`\\b${value}\\b`) }).check();
  }
}

export function surpriseDraws(page: Page) {
  const draws: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/api/surprise-training/")) {
      draws.push(request.url());
    }
  });

  return draws;
}

export async function settle(page: Page, completion: string) {
  const button = page.getByRole("button", { name: completion, exact: true });

  await expect(button).toBeEnabled();
  await expect.poll(() => surpriseLocks(page)).toBe(0);
}

export function surpriseLocks(page: Page) {
  return page.evaluate(async () => {
    const { held = [], pending = [] } = await navigator.locks.query();

    return [...held, ...pending].filter((lock) =>
      lock.name?.startsWith("atlas.surprise."),
    ).length;
  });
}
