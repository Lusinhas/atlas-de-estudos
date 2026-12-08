import { expect, type Locator } from "@playwright/test";
import { enrol } from "~/features/study/support/student";
import { resolved } from "~/features/study/support/tokens";
import { test } from "~/platform/hosting/site";

test("a lista de etapas acompanha o progresso e só troca de etapa pelo link", async ({
  page,
  site,
}) => {
  const db = await site.host.getD1Database("DB", "atlas-backend");
  await db
    .prepare(`
      INSERT INTO training_stages (id, track_id, slug, title, position, created_at)
      VALUES (
          'escala', 'trilha', 'escala', 'Escala e proporção', 2, CURRENT_TIMESTAMP
      )
    `)
    .run();
  await enrol(page, site);
  await page.goto(new URL("/treinos/matematica", site.origin).href);

  const stages = page.getByRole("navigation", { name: "Etapas do treino" });
  const first = stages.getByRole("link", { name: /^Medição/ });
  const second = stages.getByRole("link", { name: /^Escala e proporção/ });
  const progress = page.getByRole("progressbar", { name: "Seu progresso" });
  await expect(stages.getByRole("link")).toHaveCount(2);
  await expect(first).toHaveAttribute("aria-current", "page");
  await expect(second).not.toHaveAttribute("aria-current");
  await page
    .getByRole("checkbox", { name: /^Concluir:/ })
    .first()
    .check();
  await expect(progress).toHaveAttribute("value", "1");

  const row = await bounds(second);
  const bar = await bounds(progress);
  expect(row.height).toBeGreaterThanOrEqual(44);
  expect(bar.y + bar.height).toBeLessThan(row.y);

  await first.focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("ArrowDown");
  await expect(second).toBeFocused();
  await expect(page).toHaveURL(/\/treinos\/matematica$/);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\?etapa=escala$/);
  await expect(
    page.getByRole("heading", { level: 2, name: "Escala e proporção" }),
  ).toBeVisible();
  await expect(second).toHaveAttribute("aria-current", "page");
  await expect(progress).toHaveAttribute("value", "1");
  const facts = page
    .getByRole("region", { name: "Escala e proporção" })
    .locator("header .st-box-meta > span");
  await expect(facts).toHaveText(["Etapa 2 de 2", "0 atividades", "0/0 concluídas"]);
  await expect(facts.first()).toHaveCSS(
    "color",
    await resolved(page, "color", "var(--text-faint)"),
  );

  await page.emulateMedia({ forcedColors: "active" });
  await expect(second).toHaveCSS("outline-style", "solid");
  await first.click();
  await expect(page).toHaveURL(/\?etapa=medicao$/);
});

async function bounds(locator: Locator) {
  await expect(locator).toBeVisible();
  const box = await locator.boundingBox();

  if (!box) {
    throw new Error("O controle precisa estar visível para conferir sua posição.");
  }

  return box;
}
