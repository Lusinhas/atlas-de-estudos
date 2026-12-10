import { expect, test } from "@playwright/test";
import { routes } from "~/features/rendering/routes/routes";
import { hydrated } from "~/platform/browser";
import { aligned, widthAtStageTransition } from "./trail";

test("a seleção acompanha a etapa escolhida em qualquer largura", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(routes.exemplos);
  const trail = page.getByRole("navigation", { name: "Etapas da aula" });

  for (const width of [1440, 1280, 1024, 900, 700, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(() => document.fonts.ready);
    await trail.getByRole("link", { name: /^Teoria\b/ }).click();
    const examples = trail.getByRole("link", { name: /^Exemplos\b/ });

    if (width === 700) {
      expect(await widthAtStageTransition(examples)).toBe(width);
    } else {
      await examples.click();
    }

    await expect.poll(() => aligned(trail)).toBe(true);
  }
});

test("a troca de etapa não recarrega e volta pelo histórico", async ({ page }) => {
  await page.goto(routes.leitura);
  const trail = page.getByRole("navigation", { name: "Etapas da aula" });
  const exercises = trail.getByRole("link", { name: /^Exercícios\b/ });
  await hydrated(exercises);
  await page.evaluate(() => Object.assign(window, { atlasSamePage: true }));

  await exercises.click();
  await expect(page).toHaveURL(/\?modo=exercicios$/);
  await expect(page.getByRole("region", { name: "Verificação da aula" })).toBeVisible();
  await page.goBack();
  await expect(trail.getByRole("link", { name: /^Teoria\b/ })).toHaveAttribute(
    "aria-current",
    "step",
  );
  expect(await page.evaluate(() => "atlasSamePage" in window)).toBe(true);
});

test("o rodapé da etapa avança e leva o foco ao começo da etapa seguinte", async ({
  page,
}) => {
  await page.goto(routes.leitura);
  const stage = page.getByRole("region", { name: /Etapa 1 de 4/ });
  const next = stage.getByRole("link", { name: "Próxima etapa: Exemplos" });

  await expect(stage.getByRole("button", { name: "Anterior" })).toBeDisabled();
  await hydrated(next);
  await next.click();
  await expect(page).toHaveURL(/\?modo=exemplos$/);

  const label = page.locator("#etapa-atual");

  await expect(label).toHaveText(/Etapa 2 de 4.*Exemplos/);
  await expect(label).toBeFocused();
  await expect
    .poll(() => label.evaluate((element) => element.getBoundingClientRect().top))
    .toBeGreaterThanOrEqual(0);
  await page.getByRole("link", { name: "Anterior" }).click();
  await expect(page).not.toHaveURL(/modo=/);
});
