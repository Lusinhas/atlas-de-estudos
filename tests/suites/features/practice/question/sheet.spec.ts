import { expect } from "@playwright/test";
import { question } from "~/platform/fixtures";
import { test } from "~/platform/hosting/site";

test.use({ reducedMotion: "reduce" });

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

test("as ações da questão ficam numa linha a 1024 px", async ({ page, site }, {
  project,
}) => {
  test.skip(project.name === "celular", "A linha única vale para o computador.");
  await page.setViewportSize({ width: 1024, height: 800 });
  await page.goto(`${site.origin}/questoes/${question}`);
  const actions = page.locator(".pr-answer-actions");
  const submit = actions.getByRole("button", { name: "Registrar resposta" });
  const enter = actions.getByRole("link", { name: "Entrar para salvar" });

  await expect(enter).toBeVisible();
  const [first, last] = await Promise.all([submit.boundingBox(), enter.boundingBox()]);
  expect(Math.abs((first?.y ?? 0) - (last?.y ?? 0))).toBeLessThanOrEqual(1);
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
