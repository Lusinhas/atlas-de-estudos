import { expect, test } from "@playwright/test";
import { token } from "~/platform/browser";
import { question } from "~/platform/fixtures";
import { deliver } from "./exam";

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

test("a quantidade abaixo de 1 mostra o erro no campo, sem aviso flutuante", async ({
  page,
}) => {
  await page.goto("/simulados");
  const count = page.getByRole("spinbutton", { name: "Número de questões" });
  const start = page.getByRole("button", { name: "Iniciar simulado" });
  const error = "Escolha 1 questão, a única disponível para esses filtros.";

  await count.fill("9");
  await expect(count).toHaveValue("1");

  for (const typed of ["0", "", "-2", "0.5"]) {
    await count.fill(typed);
    await start.click();
    await expect(count).toBeFocused();
    await expect(count).toHaveAttribute("aria-invalid", "true");
    await expect(count).toHaveAccessibleDescription(error);
    await expect(page.locator(".sim-quantity .field-error")).toHaveCSS(
      "color",
      await token(page, "--danger"),
    );
    await expect(page.locator(".toast-card")).toHaveCount(0);
    await expect(page.getByText("1 a 60")).toHaveCount(0);
  }

  await count.fill("1");
  await expect(count).not.toHaveAttribute("aria-invalid", "true");
  await expect(count).toHaveAccessibleDescription("1 questão disponível");
});

test("no celular, o campo recusado aparece com o próprio rótulo", async ({ page }) => {
  const label = page.locator(".sim-quantity").first().locator(".label");
  const count = page.getByRole("spinbutton", { name: "Número de questões" });

  for (const width of [320, 360]) {
    await page.setViewportSize({ width, height: 640 });
    await page.goto("/simulados");
    await count.fill("");
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await page.getByRole("button", { name: "Iniciar simulado" }).click();
    await expect(count).toBeFocused();
    await expect(label).toHaveText("Número de questões");
    await expect(label).toBeInViewport({ ratio: 1 });
  }
});

test("a mensagem de limite na tela estreita abre espaço sem saltar a duração", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/simulados");
  const count = page.getByRole("spinbutton", { name: "Número de questões" });
  const label = page.getByText("Duração (minutos)", { exact: true });
  await expect(count).toHaveValue("1");

  await label.evaluate((node) => {
    const seen: number[] = [];
    const recorded = Promise.withResolvers<number[]>();
    const start = performance.now();
    const tick = () => {
      seen.push(Math.round(node.getBoundingClientRect().top + scrollY));
      if (performance.now() - start < 700) {
        requestAnimationFrame(tick);
      } else {
        recorded.resolve(seen);
      }
    };

    Object.assign(window, { seen: recorded.promise });
    requestAnimationFrame(tick);
  });
  await count.fill("9");
  await expect(count).toHaveAccessibleDescription(
    "Há 1 questão disponível para esses filtros.",
  );

  const seen = await page.evaluate(
    () => (window as unknown as { seen: Promise<number[]> }).seen,
  );
  const steps = seen.slice(1).map((value, index) => Math.abs(value - seen[index]));
  const travel = Math.abs((seen.at(-1) ?? 0) - seen[0]);

  expect(travel, seen.join(" ")).toBeGreaterThan(0);
  expect(Math.max(...steps), seen.join(" ")).toBeLessThan(travel * 0.6);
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
