import { expect, type Page, test } from "@playwright/test";
import { capture, prepare } from "~/appearance/capture/frame";
import { comparePageRaster } from "~/appearance/raster";
import { trainingCards, withTrainingCards } from "./index";

const path = "/treinos/matematica";

test("delimita a compactação e detecta um pixel e o deslocamento fora dos cards", async ({
  page,
  context,
}, info) => {
  const [other, approved] = await Promise.all([context.newPage(), context.newPage()]);
  await Promise.all([
    open(page, true),
    open(other, false),
    open(approved, false, true),
  ]);
  const snapshot = await originalCard(approved, info.outputPath("aprovado.png"));
  const cards = await trainingCards(
    page,
    other,
    info.outputPath("atividades"),
    snapshot,
  );
  expect(cards?.groups).toBe(1);
  if (!cards) {
    throw new Error("As duas listas deveriam apresentar a mesma atividade.");
  }

  const capture = (name: string) =>
    comparePageRaster(page, other, info.outputPath(name));
  expect((await capture("bruto")).raster.different).toBeGreaterThan(0);
  expect((await withTrainingCards(cards, () => capture("comum")))?.issues).toEqual([]);
  await expect(other.getByRole("list")).toBeVisible();

  await other.addStyleTag({ content: "footer::before { background: #010000; }" });
  const recolored = await withTrainingCards(cards, () => capture("cor"));
  expect(recolored?.raster.different).toBe(1);

  await other.addStyleTag({ content: "footer { margin-top: 1px; }" });
  const shifted = await withTrainingCards(cards, () => capture("espaco"));
  expect(shifted?.issues).toContainEqual(expect.stringContaining("página inteira"));

  await other.addStyleTag({ content: "li a { color: #0000ed; }" });
  const changed = await trainingCards(page, other, info.outputPath("linha"), snapshot);
  expect(changed).toBeUndefined();
});

test("preserva o conteúdo, a ordem, o estado e o destino dos exercícios", async ({
  page,
  context,
}, info) => {
  const [other, approved] = await Promise.all([context.newPage(), context.newPage()]);
  await Promise.all([
    open(page, true),
    open(other, false),
    open(approved, false, true),
  ]);
  const snapshot = await originalCard(approved, info.outputPath("aprovado.png"));
  const list = other.getByRole("list");
  const html = await list.innerHTML();
  const changes: [string, string, string][] = [
    [".st-number", "data-text", "2"],
    [".st-lesson-title", "data-text", "Outro exercício"],
    [".st-lesson-title", "href", "/aulas/outra"],
    [".st-activity-actions a", "href", "/aulas/outra"],
    ["button", "aria-pressed", "true"],
    ["button", "aria-label", "Concluir"],
  ];
  for (const [selector, name, value] of changes) {
    await list.locator(selector).evaluate(
      (element, [attribute, text]) => {
        if (attribute === "data-text") {
          element.textContent = text;
        } else {
          element.setAttribute(attribute, text);
        }
      },
      [name, value],
    );
    expect(
      await trainingCards(page, other, info.outputPath("atividades"), snapshot),
    ).toBeUndefined();
    await list.evaluate((element, original) => {
      element.innerHTML = original;
    }, html);
  }
});

async function originalCard(page: Page, path: string) {
  const version = await prepare(page.getByRole("list"));
  await capture(version, version, path);

  return () => Bun.file(path).bytes();
}

async function open(page: Page, legacy: boolean, approved = false) {
  const host = approved ? "127.0.0.1:8847" : legacy ? "legado.test" : "candidata.test";
  const url = `http://${host}${path}`;
  const title = legacy
    ? '<span class="activityCopy"><strong>Frações</strong></span>'
    : '<a class="st-lesson-title" href="/aulas/fracoes?modo=exercicios">Frações</a>';
  await page.route(url, (route) =>
    route.fulfill({
      contentType: "text/html; charset=utf-8",
      body: `<style>
        body { margin: 0; }
        li { min-height: ${legacy ? "110" : "60"}px; }
        li a { color: #0000ee; }
        footer::before { content: ""; display: block; width: 1px;
          height: 1px; background: #000; }
      </style><main><section aria-labelledby="training-stage">
        <h2 id="training-stage">Etapa</h2><section><h3>Exercícios do Atlas</h3>
        <ol class="${legacy ? "trackActivities" : "st-box"}" start="1">
        <li><div><b class="${legacy ? "activityNumber" : "st-number"}">1</b>
        ${title}</div><div class="st-activity-actions">
        <a href="/aulas/fracoes?modo=exercicios">Praticar</a>
        <button aria-pressed="false" aria-label="Concluir: Praticar · Frações">
          Concluir</button></div></li></ol></section>
      </section></main><footer>Fim</footer>`,
    }),
  );
  await page.goto(url);
}
