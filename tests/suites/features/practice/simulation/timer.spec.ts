import { expect, test } from "@playwright/test";
import { deliver } from "./exam";

test("a prova sem limite retoma a aba e aguarda a correção manual", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/simulados");
  const choice = page.getByRole("switch", { name: "Sem limite de tempo" });
  const duration = page.getByRole("spinbutton", { name: "Duração (minutos)" });

  const pace = page.locator(".sim-pace");
  await expect(pace).toContainText("30 min");
  await expect(choice).toHaveCSS("appearance", "none");
  await duration.fill("1");
  await expect(pace).toContainText("1 min");
  await choice.press("Space");
  await expect(pace).toContainText("No seu ritmo");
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
  await deliver(page, "Você respondeu a questão.");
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
  await expect(page.locator(".sim-pace")).toContainText("Confira os valores");
  await page.locator("form.sim-setup").evaluate((form: HTMLFormElement) => {
    form.noValidate = true;
  });
  await start.click();
  await expect(duration).toBeFocused();
  await expect(duration).toHaveAttribute("aria-invalid", "true");
  await expect(duration).toHaveAccessibleDescription(
    "Informe uma duração de 1 a 300 minutos.",
  );
  await expect(page.locator(".toast-card")).toHaveCount(0);
  await duration.fill("1");
  await start.click();
  await expect(page.getByText("Tempo restante")).toBeVisible();
  await page.clock.fastForward(61_000);
  await expect(
    page.getByRole("heading", { name: "Resultado do simulado" }),
  ).toBeVisible();
});
