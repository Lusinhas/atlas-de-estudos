import { expect, test } from "@playwright/test";

import { question } from "~/platform/fixtures/catalog";

test("as pistas e o motivo do erro acompanham a questão até o caderno", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(`/questoes/${question}`);

  await expect(page.getByText("Divida vinte por dez.")).toHaveCount(0);
  await page.getByRole("button", { name: /revelar primeira pista/i }).click();

  const firstHint = page
    .getByRole("listitem")
    .filter({ hasText: "Identifique os dois valores." });
  await expect(firstHint).toBeVisible();
  await expect(firstHint).toHaveCSS("animation-name", "atlas-rise");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByRole("button", { name: /próxima pista/i }).click();

  const lastHint = page
    .getByRole("listitem")
    .filter({ hasText: "Divida vinte por dez." });
  await expect(lastHint).toBeFocused();
  await expect(lastHint).toHaveCSS("animation-name", "none");

  await page.getByRole("radio", { name: /A Um/ }).check();
  await page.getByRole("button", { name: "Registrar resposta" }).click();
  await expect(page.locator(".pr-answer-reveal").first()).toHaveCSS(
    "transition-property",
    "all",
  );
  await page.getByRole("radio", { name: "Cálculo" }).check();
  await page.getByRole("button", { name: "Salvar motivo" }).click();

  const notice = page.locator(".toast-card", { hasText: "Motivo salvo." });
  await expect(notice).toBeVisible();
  await notice.getByRole("button", { name: "Fechar aviso" }).click();
  await expect(notice).toHaveCount(0);
  await expect(page.getByText("Resposta incorreta", { exact: true })).toBeVisible();

  await page.goto("/caderno/erros");

  await expect(
    page
      .getByRole("link", { name: /questão/i, exact: false })
      .and(page.locator(`a[href="/questoes/${question}"]`)),
  ).toBeVisible();

  await page.getByText("Editar classificação", { exact: true }).click();
  await page
    .getByRole("combobox", { name: "Por que você errou?" })
    .selectOption("tempo");
  await page.getByRole("button", { name: "Salvar motivo" }).click();
  await expect(
    page.getByRole("article").getByText("Tempo", { exact: true }).first(),
  ).toBeVisible();
  await page.getByRole("button", { name: "Remover classificação" }).click();
  await expect(
    page.getByRole("heading", { name: "Nenhuma questão classificada" }),
  ).toBeVisible();
});
