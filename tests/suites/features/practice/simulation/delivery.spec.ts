import { expect, test } from "@playwright/test";
import { token } from "~/platform/browser";
import { question } from "~/platform/fixtures";
import { deliver } from "./exam";

test.use({ reducedMotion: "reduce" });

test("o preparo limita o tamanho ao que o acervo oferece", async ({ page }) => {
  await page.goto("/simulados");
  const count = page.getByRole("spinbutton", { name: "Número de questões" });

  await expect(count).toHaveValue("1");
  await expect(page.getByText("1 questão disponível", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("group", { name: "Atalhos para o número de questões" }),
  ).toHaveCount(0);
  const rules = page.getByRole("complementary", { name: "Regras do simulado" });
  await expect(rules.getByRole("listitem").first()).toHaveText(
    "1 questão disponível, com banca e disciplina opcionais.",
  );

  await count.fill("9");
  await expect(count).toHaveValue("1");
  await expect(count).toHaveAccessibleDescription(
    "Há 1 questão disponível para esses filtros.",
  );
  await count.fill("2");
  await expect(count).toHaveValue("1");
  expect(
    await count.evaluate((node) => (node as HTMLInputElement).validity.valid),
  ).toBe(true);

  const presets = page.getByRole("group", { name: "Atalhos para a duração" });
  await presets.getByRole("button", { name: "90 minutos" }).click();
  await expect(page.getByRole("spinbutton", { name: "Duração (minutos)" })).toHaveValue(
    "90",
  );
  await expect(presets.getByRole("button", { name: "90 minutos" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("a entrega pede confirmação e o resultado leva aos erros e à resolução", async ({
  page,
}) => {
  await page.goto("/simulados");
  await page.getByRole("button", { name: "Iniciar simulado" }).click();

  const bar = page.locator(".sim-bar");
  await expect(bar).toContainText("Questão 1 de 1");
  await expect(page.getByRole("heading", { name: "Simulado", level: 1 })).toBeFocused();
  await expect(page.getByRole("heading", { name: "Simulados" })).toHaveCount(0);
  await expect(bar.getByRole("button", { name: "Entregar simulado" })).toBeVisible();

  await page.getByRole("button", { name: "Entregar simulado" }).click();
  const dialog = page.getByRole("dialog", { name: "Entregar o simulado?" });
  await expect(dialog).toContainText(
    "Você respondeu 0 de 1 questão. A questão em branco conta como omitida.",
  );
  await expect(
    dialog.getByRole("button", { name: "Continuar respondendo" }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("button", { name: "Entregar simulado" })).toBeFocused();

  await page.getByRole("radio", { name: /A Um/ }).check();
  await deliver(page, "Você respondeu a questão.");
  await expect(
    page.getByRole("heading", { name: "Resultado do simulado", level: 1 }),
  ).toBeFocused();

  const corrections = page.locator(".sim-correction");
  await expect(corrections.getByRole("link", { name: "Questão 1" })).toHaveAttribute(
    "href",
    `/questoes/${question}#resolucao`,
  );
  await page.getByRole("button", { name: /Só as erradas/ }).click();
  await expect(page.getByRole("button", { name: /Só as erradas/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(corrections.getByRole("listitem")).toHaveCount(1);
  await expect(corrections.locator(".question-pen[data-kind='wrong']")).toHaveCount(1);
  const outcome = corrections.getByText("Incorreta", { exact: true });
  await expect(outcome).toHaveCSS("color", await token(page, "--text-soft"));
  await expect(page.getByRole("link", { name: "Abrir caderno de erros" })).toHaveCount(
    0,
  );
  await expect(page.getByText("para guardar seu progresso no caderno.")).toBeVisible();
  await page.getByRole("button", { name: "Iniciar outro simulado" }).click();
  await expect(page.getByRole("button", { name: "Iniciar simulado" })).toBeVisible();
});
