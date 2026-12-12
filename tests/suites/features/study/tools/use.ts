import { expect, type Locator, type Page } from "@playwright/test";

export async function useSections(page: Page, trail: Locator) {
  const sections = trail.locator(".st-trail-parts[data-open] a");

  await expect(sections).toHaveCount(2);
  await expect(sections.first()).toHaveText(/Ler a legenda/);
  const anchor = await sections.first().getAttribute("href");
  await sections.first().click();
  await expect(page).toHaveURL(new RegExp(`${anchor}$`));
  await expect(trail).toBeVisible();
}

export async function useCompact(trail: Locator) {
  await expect(trail.getByRole("link")).toHaveCount(3);
  await expect(trail.locator(".st-trail-parts")).toBeHidden();
  await expect(trail.locator(".st-trail-short")).toHaveText([
    "Teoria",
    "Exercícios",
    "Rápida",
  ]);
}

export async function useNotes(page: Page) {
  const note = "Rever a razão entre centímetros e metros.";
  const trigger = page.getByRole("button", { name: /^Anotações/ });
  const panel = page.getByRole("dialog", { name: "Minhas anotações" });
  const draft = panel.getByRole("textbox", { name: "Anotação sobre a estratégia" });

  await trigger.click();
  await expect(draft).toBeFocused();
  await draft.fill(note);
  await panel.getByRole("button", { name: "Salvar anotação" }).click();
  await expect(
    page.locator(".toast-card", { hasText: "Anotação salva." }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Anotações, 1 anotação salva" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await expect(trigger).toBeFocused();
  await page.reload();
  await page.getByRole("button", { name: /^Anotações/ }).click();
  await expect(draft).toHaveValue(note);
}
