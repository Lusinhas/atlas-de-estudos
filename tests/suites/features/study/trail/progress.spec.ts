import { expect, type Locator } from "@playwright/test";
import { routes } from "~/features/rendering/routes/routes";
import { answer, complete } from "~/features/study/support/surprise";
import { enrol } from "~/platform/accounts";
import { test } from "~/platform/hosting/site";

test("a estratégia distingue a etapa aberta das concluídas", async ({ page, site }) => {
  await enrol(page, site);
  await page.goto(site.origin + routes.estrategia);
  const trail = page.getByRole("navigation", { name: "Etapas da estratégia" });
  const label = page.locator("#etapa-atual");

  await expect(label).toContainText("Etapa 1 de 3");
  await progress(trail, 0);
  await complete(page);
  await progress(trail, 1);

  await trail.getByRole("link", { name: /^Exercícios/ }).click();
  await expect(label).toContainText("Etapa 2 de 3");
  await progress(trail, 1);

  await page.getByRole("button", { name: "Iniciar verificação" }).click();
  await answer(page, [10, 20, 30]);
  await page.getByRole("button", { name: "Corrigir respostas" }).click();
  await progress(trail, 3);
});

async function progress(trail: Locator, done: number) {
  const summary = trail.locator(".st-trail-summary");
  const bars = summary.locator(".st-trail-bar");

  await expect(summary).toContainText(`${done} de 3 etapas concluídas`);
  await expect(summary).toContainText(`${Math.round((100 * done) / 3)}%`);
  await expect(bars).toHaveCount(3);
  await expect
    .poll(() =>
      bars.evaluateAll((nodes) =>
        nodes.map((bar) => {
          const fill = bar.firstElementChild;

          return fill?.clientWidth === bar.clientWidth && bar.clientWidth > 0;
        }),
      ),
    )
    .toEqual([done >= 1, done >= 2, done >= 3]);
}
