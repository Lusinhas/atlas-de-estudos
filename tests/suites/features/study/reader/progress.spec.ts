import { expect, type Locator } from "@playwright/test";
import { routes } from "~/features/rendering/routes";
import { enrol } from "~/features/study/support/student";
import { resolved } from "~/features/study/support/tokens";
import { test } from "~/platform/hosting/site";

const locked = "Disponível depois de concluir a leitura e passar na verificação.";

test.beforeEach(async ({ page, site }) => {
  await enrol(page, site);
});

test("a conclusão da leitura e da verificação libera a aula rápida neste aparelho", async ({
  page,
  site,
}) => {
  await page.goto(`${site.origin}${routes.rapida}`);
  const unlock = page.getByRole("region", { name: "Liberar a Aula rápida" });
  await expect(unlock).toBeVisible();
  await expect(
    unlock.getByRole("link", { name: "Fazer a verificação" }),
  ).toHaveAttribute("href", `${routes.exercicios}#verificacao`);
  const trail = page.getByRole("navigation", { name: "Etapas da aula" });
  const quick = trail.getByRole("link", { name: /^Aula rápida\b/ });
  await expect(quick).toHaveAccessibleDescription(locked);
  await trail.getByRole("link", { name: /^Teoria\b/ }).click();
  await page.getByRole("button", { name: "Tamanho do texto" }).click();
  await expect(page.getByRole("group", { name: "Tamanho do texto" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("group", { name: "Tamanho do texto" })).toBeHidden();
  await page.getByRole("button", { name: "Concluir sem verificar" }).click();
  const completed = page.getByRole("button", { name: "Concluída", exact: true });
  await expect(completed).toHaveAttribute("aria-pressed", "true");
  await expect(completed.locator('[data-face="done"] svg')).toBeVisible();
  await completed.blur();
  await page.mouse.move(0, 0);
  await expect(completed).toHaveCSS(
    "background-color",
    await resolved(page, "background-color", "var(--success-fill)"),
  );
  await expect(completed).toHaveCSS(
    "color",
    await resolved(page, "color", "var(--success-ink)"),
  );
  const face = completed.locator('[data-face="done"]');
  const base = await resolved(page, "transition-duration", "var(--duration-base)");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(face).toHaveCSS("transition-duration", base);
  expect(await tint(completed)).toBe(base);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(face).toHaveCSS("transition-duration", "0s");
  expect(await tint(completed)).toBe("0s");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.evaluate(() =>
    document.documentElement.setAttribute("data-motion", "paused"),
  );
  expect(await tint(completed)).toBe("0s");
  await page.evaluate(() => document.documentElement.removeAttribute("data-motion"));
  await trail.getByRole("link", { name: /^Exercícios\b/ }).click();
  const verification = page.getByRole("region", { name: "Verificação da aula" });
  await verification.getByRole("button", { name: "Iniciar verificação" }).click();
  const submit = page.getByRole("button", { name: "Corrigir respostas" });
  await expect(submit).toBeDisabled();
  await expect(submit).toHaveCSS(
    "background-color",
    await resolved(page, "background-color", "var(--sunken)"),
  );

  for (const [index, value] of [10, 20, 30].entries()) {
    const group = page.getByRole("group", { name: `Questão ${index + 1} de 3` });
    await group.getByRole("radio", { name: new RegExp(`\\b${value}\\b`) }).check();
  }

  await submit.click();
  await expect(page.getByText("Correta", { exact: true })).toHaveCount(3);
  const first = page.getByRole("group", { name: /^Questão 1 de 3/ });
  await expect(first.getByRole("status")).toHaveCSS(
    "background-color",
    await resolved(page, "background-color", "var(--success-surface)"),
  );
  await expect(first.locator('label[data-grade="true"]')).toHaveCount(1);
  await quick.click();
  await page.reload();

  await expect(
    page.getByRole("heading", { name: "Aula rápida", exact: true }),
  ).toBeVisible();
  await expect(quick).not.toHaveAttribute("aria-describedby");
});

test("a verificação leva o foco à primeira questão e o mantém após uma falha", async ({
  page,
  site,
}) => {
  const assessment = "**/api/assessments/**";
  await page.route(assessment, (route) => route.fulfill({ status: 503 }));
  await page.goto(`${site.origin}${routes.exercicios}`);
  const verification = page.getByRole("region", { name: "Verificação da aula" });
  const start = verification.getByRole("button", { name: "Iniciar verificação" });
  await expect(start).toBeVisible();

  await start.focus();
  await page.keyboard.press("Enter");
  await expect(
    verification.getByText("Não foi possível abrir a verificação. Tente novamente."),
  ).toBeVisible();
  await expect(start).toBeFocused();

  await page.unroute(assessment);
  await page.keyboard.press("Enter");
  const first = page.getByRole("group", { name: "Questão 1 de 3" });
  await expect(first.locator("legend")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(first.getByRole("radio").first()).toBeFocused();
});

function tint(button: Locator) {
  return button.evaluate((node) => {
    const style = getComputedStyle(node);
    const index = style.transitionProperty.split(", ").indexOf("background-color");

    return style.transitionDuration.split(", ")[index];
  });
}
