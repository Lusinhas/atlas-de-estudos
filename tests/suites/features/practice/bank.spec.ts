import { expect, test } from "@playwright/test";

import { question } from "~/platform/fixtures/catalog";

test("o formulário mantém a fase de um link mesmo sem ela no catálogo", async ({
  page,
}) => {
  await page.goto("/questoes?fases=Etapa+%C3%BAnica");

  const phase = page.getByRole("combobox", { name: "Fase", exact: true });

  await expect(phase).toHaveValue("Etapa única");
  await page.getByRole("searchbox", { name: "Pesquisar" }).fill("razão");
  await page.getByRole("button", { name: "Buscar questões" }).click();

  await expect(page).toHaveURL(
    (url) =>
      url.searchParams.get("busca") === "razão" &&
      url.searchParams.get("fases") === "Etapa única",
  );
  await expect(phase).toHaveValue("Etapa única");
});

test("responder preserva a marca de revisão feita em outra aba", async ({
  page,
  context,
}) => {
  const path = `/questoes/${question}`;
  await page.goto(path);
  const answer = page.getByRole("radio", { name: /A Um/ });
  await answer.check();

  const second = await context.newPage();
  await second.goto(path);
  const review = second.getByRole("checkbox", { name: "Revisar depois" });
  await review.click();
  await expect(review).toBeChecked();
  await second.close();

  await page.getByRole("button", { name: "Registrar resposta" }).click();
  await expect(page.getByText("Resposta incorreta", { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("checkbox", { name: "Revisar depois" })).toBeChecked();
});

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
  await expect(firstHint).toHaveCSS("animation-name", "reveal-hint");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByRole("button", { name: /próxima pista/i }).click();

  const lastHint = page
    .getByRole("listitem")
    .filter({ hasText: "Divida vinte por dez." });
  await expect(lastHint).toBeFocused();
  await expect(lastHint).toHaveCSS("animation-name", "none");

  await page.getByRole("radio", { name: /A Um/ }).check();
  await page.getByRole("button", { name: "Registrar resposta" }).click();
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
