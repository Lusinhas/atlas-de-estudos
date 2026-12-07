import { expect } from "@playwright/test";
import { routes } from "~/features/rendering/routes";
import { enrol } from "~/features/study/support/student";
import { resolved } from "~/features/study/support/tokens";
import { test } from "~/platform/hosting/site";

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
  const tabs = page.getByRole("navigation", { name: "Abas da aula" });
  const quick = tabs.getByRole("link", { name: "Aula rápida" });
  await expect(quick).toHaveAccessibleDescription(
    "Disponível após concluir a leitura e passar na verificação.",
  );
  await tabs.getByRole("link", { name: "Teoria" }).click();
  await tabs.getByRole("button", { name: "Tamanho do texto" }).click();
  await expect(tabs.getByRole("group", { name: "Tamanho do texto" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(tabs.getByRole("group", { name: "Tamanho do texto" })).toBeHidden();
  await page.getByRole("button", { name: "Marcar aula como concluída" }).click();
  const completed = page.getByRole("button", { name: "Aula concluída", exact: true });
  await expect(completed).toHaveAttribute("aria-pressed", "true");
  await expect(completed.locator('[data-current="true"] svg')).toBeVisible();
  await completed.blur();
  await page.mouse.move(0, 0);
  await expect(completed).toHaveCSS(
    "background-color",
    await resolved(page, "background-color", "var(--success-surface)"),
  );
  const current = completed.locator('[data-current="true"]');
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(current).toHaveCSS(
    "transition-duration",
    await resolved(page, "transition-duration", "var(--duration-base)"),
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(current).toHaveCSS("transition-duration", "0s");
  await tabs.getByRole("link", { name: "Exercícios" }).click();
  const verification = page.getByRole("region", { name: "Verificação da aula" });
  await verification.getByRole("button", { name: "Iniciar verificação" }).click();
  const submit = page.getByRole("button", { name: "Corrigir respostas" });
  await expect(submit).toBeDisabled();
  await expect(submit).toHaveCSS(
    "background-color",
    await resolved(page, "background-color", "var(--sunken)"),
  );

  for (const [index, value] of [10, 20, 30].entries()) {
    const group = page.getByRole("group", { name: `Questão ${index + 1}` });
    await group.getByRole("radio", { name: new RegExp(`\\b${value}\\b`) }).check();
  }

  await submit.click();
  await expect(page.getByText("Correta", { exact: true })).toHaveCount(3);
  const first = page.getByRole("group", { name: "Questão 1" });
  await expect(first.getByRole("status")).toHaveCSS(
    "background-color",
    await resolved(page, "background-color", "var(--success-surface)"),
  );
  await expect(first.locator('label[data-correct="true"]')).toHaveCount(1);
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
  await expect(
    page.getByRole("button", { name: "Marcar aula como concluída" }),
  ).toBeEnabled();
  const verification = page.getByRole("region", { name: "Verificação da aula" });
  const start = verification.getByRole("button", { name: "Iniciar verificação" });

  await start.focus();
  await page.keyboard.press("Enter");
  await expect(
    verification.getByText("Não foi possível abrir a verificação. Tente novamente."),
  ).toBeVisible();
  await expect(start).toBeFocused();

  await page.unroute(assessment);
  await page.keyboard.press("Enter");
  await expect(verification.getByText("Questão 1", { exact: true })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("group", { name: "Questão 1" }).getByRole("radio").first(),
  ).toBeFocused();
});
