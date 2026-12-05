import { expect, test } from "@playwright/test";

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

test("a prova sem limite retoma a aba e aguarda a correção manual", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/simulados");
  const choice = page.getByRole("switch", { name: "Sem limite de tempo" });
  const duration = page.getByRole("spinbutton", { name: "Duração (minutos)" });

  await expect(choice).toHaveCSS("appearance", "none");
  await duration.fill("1");
  await choice.press("Space");
  await expect(duration).toBeDisabled();
  await expect(page.getByRole("button", { name: "Aumentar a duração" })).toBeDisabled();
  await choice.uncheck();
  await expect(duration).toHaveValue("1");
  await choice.check();
  await page.getByRole("button", { name: "Iniciar simulado" }).click();

  const answer = page.getByRole("radio", { name: /B Dois/ });
  await answer.check();
  await page.reload();
  await page.clock.fastForward("06:00:00");
  await expect(answer).toBeChecked();
  await expect(page.getByText("Sem limite de tempo", { exact: true })).toBeVisible();
  await expect(page.getByText("Tempo restante")).toHaveCount(0);
  await page.getByRole("button", { name: "Corrigir simulado" }).click();
  await expect(
    page.getByRole("heading", { name: "Resultado do simulado" }),
  ).toBeVisible();
});

test("o modo cronometrado rejeita duração zero e corrige ao vencer o prazo", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/simulados");
  const duration = page.getByRole("spinbutton", { name: "Duração (minutos)" });
  const start = page.getByRole("button", { name: "Iniciar simulado" });

  await duration.fill("0");
  await page.locator("form.sim-setup").evaluate((form: HTMLFormElement) => {
    form.noValidate = true;
  });
  await start.click();
  await expect(page.getByRole("alert")).toHaveText(
    "Informe uma duração de 1 a 300 minutos.",
  );
  await duration.fill("1");
  await start.click();
  await expect(page.getByText("Tempo restante")).toBeVisible();
  await page.clock.fastForward(61_000);
  await expect(
    page.getByRole("heading", { name: "Resultado do simulado" }),
  ).toBeVisible();
});
