import { expect, test } from "@playwright/test";
import { deliver, openCard } from "./exam";

test("o simulado retoma a resposta e a corrige no servidor", async ({ page }) => {
  await page.goto("/simulados");
  const count = page.getByRole("spinbutton", { name: "Número de questões" });
  const duration = page.getByRole("spinbutton", { name: "Duração (minutos)" });
  const fewer = page.getByRole("button", { name: "Reduzir o número de questões" });
  const shorter = page.getByRole("button", { name: "Reduzir a duração" });
  const longer = page.getByRole("button", { name: "Aumentar a duração" });

  await count.fill("2");
  await expect(count).toHaveValue("1");
  await expect(fewer).toBeDisabled();
  await duration.fill("2");
  await shorter.press("Enter");
  await expect(duration).toHaveValue("1");
  await expect(shorter).toBeDisabled();
  await duration.fill("299");
  await longer.click();
  await expect(duration).toHaveValue("300");
  await expect(longer).toBeDisabled();
  await duration.fill("301");
  await expect(duration).toHaveValue("300");
  await expect(duration).toHaveAccessibleDescription("O limite é de 300 minutos.");
  await duration.fill("0");
  await page.getByRole("button", { name: "Iniciar simulado" }).click();
  await expect(duration).toBeFocused();
  await expect(page.getByRole("button", { name: "Iniciar simulado" })).toBeVisible();
  await duration.fill("30");
  await page.getByRole("button", { name: "Iniciar simulado" }).click();

  const answer = page.getByRole("radio", { name: /B Dois/ });
  await answer.check();
  await page.reload();

  await expect(answer).toBeChecked();
  await expect(page.getByRole("progressbar")).toHaveAccessibleName(
    "Questões respondidas 1 de 1",
  );
  await openCard(page);
  await expect(
    page.getByRole("button", { name: "Questão 1, respondida (B)" }),
  ).toHaveAttribute("aria-current", "step");
  await page.keyboard.press("Escape");
  await deliver(page, "Você respondeu a questão.");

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
