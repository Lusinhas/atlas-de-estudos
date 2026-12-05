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

test("as pistas e o motivo do erro acompanham a questão até o caderno", async ({
  page,
}) => {
  await page.goto(`/questoes/${question}`);

  await expect(page.getByText("Divida vinte por dez.")).toHaveCount(0);
  await page.getByRole("button", { name: /revelar primeira pista/i }).click();

  await expect(page.getByText("Identifique os dois valores.")).toBeVisible();
  await page.getByRole("button", { name: /próxima pista/i }).click();

  const lastHint = page
    .getByRole("listitem")
    .filter({ hasText: "Divida vinte por dez." });
  await expect(lastHint).toBeFocused();

  await page.getByRole("radio", { name: /A Um/ }).check();
  await page.getByRole("button", { name: "Registrar resposta" }).click();
  await page.getByRole("radio", { name: "Cálculo" }).check();
  await page.getByRole("button", { name: "Salvar motivo" }).click();

  await expect(page.getByText("Motivo salvo.")).toBeVisible();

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

test("o simulado retoma a resposta e a corrige no servidor", async ({ page }) => {
  await page.goto("/simulados");
  const count = page.getByRole("spinbutton", { name: "Número de questões" });
  const duration = page.getByRole("spinbutton", { name: "Duração (minutos)" });
  const fewer = page.getByRole("button", { name: "Reduzir o número de questões" });
  const longer = page.getByRole("button", { name: "Aumentar a duração" });

  await count.fill("2");
  await fewer.press("Enter");
  await expect(count).toHaveValue("1");
  await expect(fewer).toBeDisabled();
  await duration.fill("299");
  await longer.click();
  await expect(duration).toHaveValue("300");
  await expect(longer).toBeDisabled();
  await duration.fill("301");
  await page.getByRole("button", { name: "Iniciar simulado" }).click();
  await expect(duration).toBeFocused();
  await duration.fill("30");
  await page.getByRole("button", { name: "Iniciar simulado" }).click();

  const answer = page.getByRole("radio", { name: /B Dois/ });
  await answer.check();
  await page.reload();

  await expect(answer).toBeChecked();
  await expect(page.getByRole("progressbar")).toHaveAccessibleName(
    "Questões respondidas 1 de 1",
  );
  await expect(
    page.getByRole("button", { name: "Questão 1, respondida" }),
  ).toHaveAttribute("aria-current", "step");
  await page.getByRole("button", { name: "Corrigir simulado" }).click();

  await expect(
    page.getByRole("heading", { name: "Resultado do simulado" }),
  ).toBeVisible();
  const totals = page.getByLabel("Desempenho no simulado");
  for (const [label, count] of [
    ["Corretas", "1"],
    ["Incorretas", "0"],
    ["Omitidas", "0"],
    ["Alteradas", "0"],
  ]) {
    await expect(
      totals
        .locator("div")
        .filter({ has: page.getByText(label, { exact: true }) })
        .locator("dd"),
    ).toHaveText(count);
  }
});
