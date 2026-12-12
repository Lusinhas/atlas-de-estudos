import { expect, type Locator } from "@playwright/test";
import { reading } from "~/features/study/support/lessons";
import { enrol } from "~/platform/accounts";
import { test } from "~/platform/hosting/site";
import { holdPull } from "~/platform/notebook";

test("enquanto o caderno não responde, o curso e o treino não oferecem Começar", async ({
  page,
  site,
}) => {
  await enrol(page, site);
  const release = await holdPull(page);
  const head = page.locator("main .masthead");
  const placeholder = head.locator(".st-resume[data-pending]");

  await page.goto(`${site.origin}/aulas/matematica`);
  await expect(placeholder).toBeVisible();
  await expect(placeholder).not.toHaveAttribute("aria-busy", /./u);
  expect(await sweep(placeholder)).toBe("none");
  await expect(head.getByRole("link", { name: /^Começar/u })).toHaveCount(0);
  await expect(
    page.getByRole("complementary", { name: "Sobre o curso" }),
  ).toContainText("Carregando o progresso…");

  await page.goto(`${site.origin}/treinos/matematica`);
  await expect(placeholder).toBeVisible();
  await expect(head.getByRole("link", { name: /^Começar/u })).toHaveCount(0);
  await expect(head.locator(".st-progress[data-pending] > .skeleton")).toHaveCount(2);
  await expect(head.locator(".st-progress")).not.toContainText("Carregando");

  release();
  await expect(head.getByRole("link", { name: /^Começar/u })).toBeVisible();
  await expect(placeholder).toHaveCount(0);
});

test("o cabeçalho da aula traz etiquetas rotuladas e as questões desde o HTML", async ({
  page,
  site,
}) => {
  await enrol(page, site);
  const release = await holdPull(page);

  await page.goto(`${site.origin}${reading}`);
  const head = page.locator("main .masthead");
  const chips = head.locator(".masthead-meta > span");

  await expect(chips).toContainText(["Leitura:", "Questões: 3"]);
  await expect(head.locator(".eyebrow")).toHaveCount(0);
  await expect(head).toHaveCSS("border-bottom-style", "solid");

  for (const text of await chips.allTextContents()) {
    expect(text).toMatch(/^[^:]+: .+$/u);
  }

  release();
  await expect(chips.filter({ hasText: "Questões: 3" })).toHaveCount(1);
});

function sweep(target: Locator) {
  return target.evaluate((node) => getComputedStyle(node, "::after").content);
}
