import { expect, test } from "../../inputs/browser";

import { lesson, notebook, saveNote } from "./index";

test("a leitura guarda anotação e conclusão após recarregar", async ({ page }) => {
  await page.goto("/aulas");
  await page.getByRole("link", { name: /Território/ }).click();
  await expect(page.getByText("Ler um mapa", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: /Escala dos mapas/ }).click();
  await expect(page).toHaveURL(new RegExp(lesson + "$"));
  await expect(page.getByRole("article")).toContainText("A régua mede a distância");

  const ruler = page.getByRole("img", { name: "Escala de exemplo" });
  await ruler.scrollIntoViewIfNeeded();
  await expect
    .poll(() => ruler.evaluate((image) => (image as HTMLImageElement).naturalWidth))
    .toBe(100);

  const note = "A distância depende da escala.";
  await saveNote(page, note);
  await page.getByRole("button", { name: "Marcar aula como concluída" }).click();
  await expect(page.getByRole("button", { name: "Aula concluída" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "Aula concluída" })).toBeVisible();

  await notebook(page);
  await page.reload();
  await page
    .getByRole("combobox", { name: "Coleção", exact: true })
    .selectOption({ label: "Anotações" });
  await expect(page.getByText(note, { exact: true })).toBeVisible();
  await page
    .getByRole("combobox", { name: "Coleção", exact: true })
    .selectOption({ label: "Aulas concluídas" });
  await expect(page.getByRole("heading", { name: "Escala dos mapas" })).toBeVisible();
});

test("o treino registra a atividade e oferece a aula correspondente", async ({
  page,
}) => {
  await page.goto("/treinos");
  await page.getByRole("link", { name: /Treino de cartografia/ }).click();
  await expect(page.getByRole("progressbar")).toHaveAttribute("value", "0");

  await page.getByRole("button", { name: /^Concluir: .*Escala dos mapas$/ }).click();
  await expect(page.getByRole("progressbar")).toHaveAttribute("value", "1");
  await page.reload();
  await expect(page.getByRole("progressbar")).toHaveAttribute("value", "1");

  await page.getByRole("link", { name: /Escala dos mapas/ }).click();
  await expect(page).toHaveURL(new RegExp(lesson + "$"));
});

test("atividades concluídas em duas abas permanecem no progresso", async ({
  context,
  page,
}) => {
  const stale = await context.newPage();
  await stale.addInitScript(() => {
    Object.defineProperty(window, "BroadcastChannel", { value: undefined });
    window.addEventListener("focus", (event) => event.stopImmediatePropagation(), true);
  });
  const path = "/treinos/territorio?etapa=ler-um-mapa";
  await page.goto(path);
  await stale.goto(path);
  await expect(stale.getByRole("progressbar")).toHaveAttribute("value", "0");
  await page
    .getByRole("button", { name: /^Concluir: .*Escala dos mapas$/ })
    .first()
    .click();
  await expect(page.getByRole("progressbar")).toHaveAttribute("value", "1");
  await expect(stale.getByRole("progressbar")).toHaveAttribute("value", "0");

  await stale.getByRole("button", { name: /^Concluir: .*Curvas de nível$/ }).click();
  await expect(stale.getByRole("progressbar")).toHaveAttribute("value", "2");
  await stale.reload();
  await expect(stale.getByRole("progressbar")).toHaveAttribute("value", "2");
});

test("trocar de área atualiza os cursos sem consultar o servidor", async ({ page }) => {
  await page.goto("/aulas");
  await expect(page.locator(".tabRail[data-painted]")).toBeVisible();
  const areas = page.getByRole("navigation", { name: "Filtrar aulas por área" });
  const course = page.locator('.courseDirectory a[href="/aulas/territorio"]');
  await expect(course).toBeVisible();

  const requests: string[] = [];
  await page.route(/\/aulas\.data(?:\?|$)/, (route) => {
    requests.push(route.request().url());

    return route.abort();
  });
  await areas.getByRole("link", { name: "Matemática" }).click();
  await expect(page).toHaveURL(/area=matematica/);
  await expect(course).toHaveCount(0);
  await areas.getByRole("link", { name: "Ciências Humanas", exact: true }).click();
  await expect(course).toBeVisible();
  await page.goBack();
  await expect(course).toHaveCount(0);
  expect(requests).toEqual([]);
});
