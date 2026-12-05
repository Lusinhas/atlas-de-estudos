import { artworkTest, expect, test } from "../../inputs/browser";

import { dataHints } from "./index";

test("as abas antecipam só a primeira página pública indicada", async ({ page }) => {
  await page.addInitScript(() => {
    const network = Object.assign(new EventTarget(), { effectiveType: "4g" });
    Object.defineProperty(navigator, "connection", { value: network });
  });
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Seções de estudo" });
  await expect(nav.locator(".tabRail[data-painted]")).toBeVisible();
  const hints = dataHints(page);
  await expect(hints).toHaveCount(0);

  for (const [label, path] of [
    ["Aulas", "aulas"],
    ["Questões", "questoes"],
  ] as const) {
    const link = nav.getByRole("link", { name: label });
    await link.focus();
    await expect(hints).toHaveCount(1);
    await expect(hints).toHaveAttribute("href", `/${path}.data`);
    await link.blur();
  }

  const notebook = page.getByRole("banner").getByRole("link", { name: "Meu caderno" });
  await notebook.focus();
  await expect(hints).toHaveCount(0);
});

test("a economia de dados dispensa a antecipação", async ({ page }) => {
  await page.addInitScript(() => {
    const network = Object.assign(new EventTarget(), { saveData: true });
    Object.defineProperty(navigator, "connection", { value: network });
  });
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Seções de estudo" });
  const link = nav.getByRole("link", { name: "Questões" });
  await link.focus();
  await expect(link).toBeFocused();
  await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 250)));
  await expect(dataHints(page)).toHaveCount(0);
});

test("Estratégias anima a ida e a volta", async ({ page }) => {
  await page.goto("/treinos");
  await page.getByRole("link", { name: "Explorar estratégias" }).click();
  await expect(
    page.getByRole("heading", { name: "Estratégias de prova" }),
  ).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-turn", "forward");

  const cover = page.locator(".mastCopy");
  await expect(cover.locator("p")).not.toHaveText("");
  await expect(cover.getByRole("link", { name: "Começar a leitura" })).toHaveCount(0);
  await page
    .getByRole("link", { name: /Ler o comando/ })
    .first()
    .click();
  await expect(
    page.getByRole("heading", { name: "Ler o comando" }).first(),
  ).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-turn", "forward");
  await page.goBack();
  await expect(
    page.getByRole("heading", { name: "Estratégias de prova" }),
  ).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-turn", "back");
});

test("a navegação entre páginas internas anima a ida e a volta", async ({ page }) => {
  for (const [start, target] of [
    ["/aulas", "/aulas/territorio"],
    ["/aulas/territorio", "/aulas/territorio/escala"],
    ["/questoes", "/questoes/14028d21-9d06-45ae-8711-70e37034b9c5"],
    ["/redacoes", "/redacoes/211523d0-8587-47fc-ab9a-d312d4f69a0b"],
  ] as const) {
    await page.goto(start);
    const link = page.getByRole("main").locator(`a[href="${target}"]`).first();
    await expect(link).toBeVisible();
    await expect(page.locator(".tabRail[data-painted]")).toBeVisible();
    await link.click();
    await expect(page).toHaveURL((url) => url.pathname === target);
    await expect(page.locator("html")).toHaveAttribute("data-turn", "forward");
    await page.goBack();
    await expect(page).toHaveURL((url) => url.pathname === start);
    await expect(page.locator("html")).toHaveAttribute("data-turn", "back");
  }
});

artworkTest("Estratégias carrega a capa local", async ({ page }) => {
  await page.goto("/treinos/estrategias");
  const art = page.locator(".mastArt img");
  await expect(art).toHaveAttribute("src", "/art/sections/strategy.png");
  await expect
    .poll(() => art.evaluate((node) => (node as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0);
});
