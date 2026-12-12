import { expect } from "@playwright/test";
import { question } from "~/platform/fixtures";
import { test } from "~/platform/hosting/site";

test("a folha da questão nomeia as alternativas e mostra o gabarito uma vez", async ({
  page,
  site,
}) => {
  await page.goto(`${site.origin}/questoes/${question}`);
  const sheet = page.locator(".pr-sheet");
  const options = sheet.getByRole("group", { name: "Escolha uma alternativa" });

  await expect(options.getByRole("radio")).toHaveCount(2);
  await expect(options.locator("legend")).toBeVisible();
  await expect(sheet.locator(".pr-answer")).toHaveCSS("border-top-width", "0px");

  await options.getByRole("radio", { name: /A Um/ }).check();
  await sheet.getByRole("button", { name: "Registrar resposta" }).click();
  await expect(sheet.getByText("Resposta incorreta", { exact: true })).toBeVisible();
  await expect(sheet.getByText("Gabarito")).toHaveCount(1);
  await expect(options.getByRole("radio", { name: /B Dois Gabarito/ })).toBeVisible();
});

test("a dica acompanha a escolha sem deslocar as ações", async ({ page, site }, {
  project,
}) => {
  const width = project.name === "celular" ? 320 : 1024;
  await page.setViewportSize({ width, height: 800 });
  await page.goto(`${site.origin}/questoes/${question}`);
  await page.evaluate(() => document.fonts.ready);
  const actions = page.locator(".pr-answer-actions");
  const submit = actions.getByRole("button");
  await expect(submit).toHaveAccessibleName("Registrar resposta");
  const entry = actions.getByRole("link", { name: "Entrar para salvar" });

  await expect(submit).toBeDisabled();
  await expect(submit).toHaveAccessibleDescription("Marque uma alternativa.");
  const before = await actions.evaluate((bar) => bar.clientHeight);
  await expect(entry).toBeVisible();
  const [first, last] = await Promise.all([submit.boundingBox(), entry.boundingBox()]);
  expect(Math.abs((first?.y ?? 0) - (last?.y ?? 0))).toBeLessThanOrEqual(1);

  await page.getByRole("radio", { name: /B Dois/ }).check();
  await expect(submit).toBeEnabled();
  await expect(submit).toHaveAccessibleDescription("Alternativa B marcada");
  const after = await actions.evaluate(async (bar) => {
    await Promise.all(bar.getAnimations().map((motion) => motion.finished));
    return bar.clientHeight;
  });
  expect(after).toEqual(before);

  await submit.click();
  await expect(actions.getByRole("link", { name: "Entre", exact: true })).toBeVisible();
  await expect(entry).toHaveCount(0);
  await page.getByRole("radio", { name: /A Um/ }).check();
  await expect(submit).toHaveAccessibleDescription("Alternativa A marcada");
  await expect(entry).toBeVisible();
});

test("a questão única reúne a posição e a volta ao banco", async ({ page, site }) => {
  await page.goto(`${site.origin}/questoes/${question}`);
  const step = page.getByRole("navigation", { name: "Próximo passo" });
  const back = step.getByRole("link", { name: "Voltar ao banco" });
  await expect(back).toHaveAttribute("href", `/questoes#q-${question}`);
  await expect(step.getByText("Questão 1 de 1 no banco")).toBeVisible();

  const header = await step.locator("header").boundingBox();
  const link = await back.boundingBox();
  if ((page.viewportSize()?.width ?? 0) > 720) {
    expect(Math.abs((header?.y ?? 0) - (link?.y ?? 0))).toBeLessThan(6);
  } else {
    expect(link?.width).toBeGreaterThan(((await step.boundingBox())?.width ?? 0) * 0.8);
  }
});

test("no celular, as ações dos painéis da questão ocupam a largura toda", async ({
  page,
  site,
}, { project }) => {
  test.skip(project.name !== "celular", "A largura total vale para o celular.");
  await page.goto(`${site.origin}/questoes/${question}`);
  const main = page.locator(".pr-main");
  const hint = main.getByRole("button", { name: "Revelar primeira pista" });
  const note = main.getByRole("link", { name: "Entrar para anotar" });

  await note.scrollIntoViewIfNeeded();
  const [hintBox, noteBox] = await Promise.all([
    hint.boundingBox(),
    note.boundingBox(),
  ]);
  expect(Math.round(hintBox?.width ?? 0)).toBe(Math.round(noteBox?.width ?? 0));
  expect(Math.round(hintBox?.height ?? 0)).toBe(Math.round(noteBox?.height ?? 0));
});
