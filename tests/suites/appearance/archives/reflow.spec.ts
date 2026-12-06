import { expect, type Page, test } from "@playwright/test";
import { compareApprovedPage } from "~/appearance/approved";
import { archiveControls, withArchiveControls } from ".";
import { archiveLocation } from "./scope";

test("o novo seletor reflui livremente e qualquer pixel da área comum continua medido", async ({
  page,
  context,
}, info) => {
  const current = await context.newPage();
  await Promise.all([open(page, false), open(current, true)]);
  const group = current.getByRole("group", { name: "Filtrar por instituição" });
  const list = current.getByRole("list");
  const location = () => list.evaluate((element) => element.getBoundingClientRect().y);
  const top = await location();
  const compare = (name: string) =>
    compareApprovedPage(page, current, info.outputPath(name));
  await group.evaluate((element) => {
    element.style.height = "115px";
  });
  expect(await location()).toBeGreaterThan(top);
  const resized = await compare("redesenho");
  expect(resized.rawRaster?.different).toBeGreaterThan(0);
  expect(resized.raster.different).toBe(0);
  expect(resized).toMatchObject({ issues: [], normalized: { different: 0 } });
  await expect(group).toBeVisible();
  await expect(page.getByRole("link", { name: "AFA" })).toBeVisible();

  await list.evaluate((element) => {
    element.style.backgroundImage = "linear-gradient(red,red)";
    element.style.backgroundSize = "1px 1px";
    element.style.backgroundRepeat = "no-repeat";
  });
  const pixel = await compare("caderno");
  expect(pixel.normalized?.different).toBe(1);
  expect(pixel.issues.length).toBeGreaterThan(0);

  await current.locator("form").evaluate((form) => {
    form.style.paddingBottom = "1px";
  });
  expect((await compare("espaco")).normalized?.different).toBeGreaterThan(1);
});

test("a exclusão se limita aos controles identificados e restaura a DOM após erro", async ({
  page,
  context,
}) => {
  const current = await context.newPage();
  await Promise.all([open(page, false), open(current, true)]);
  const controls = await archiveControls(page, current);
  expect(controls).toBeDefined();
  if (!controls) throw new Error("Faltam os controles da prova.");

  const input = controls.group.getByRole("checkbox");
  await input.focus();
  await expect(
    withArchiveControls(controls, async () => {
      await expect(current.getByRole("textbox", { name: "Pesquisar" })).toBeVisible();
      throw new Error("captura interrompida");
    }),
  ).rejects.toThrow("captura interrompida");
  await expect(controls.original).toBeVisible();
  await expect(controls.group).toBeVisible();
  await expect(controls.simulation).toBeVisible();
  await expect(input).toBeFocused();

  await current.evaluate(() => history.replaceState(null, "", "/questoes"));
  expect(await archiveControls(page, current)).toBeUndefined();
});

async function open(page: Page, candidate: boolean) {
  const origin = candidate ? "https://atual.example" : "https://antigo.example";
  const simulation = candidate ? '<a href="/simulados">Explorar simulados</a>' : "";
  const former = candidate
    ? ""
    : '<section aria-labelledby="exam-boards"><a href="/provas">AFA</a></section>';
  const group = candidate
    ? '<fieldset><legend>Filtrar por instituição</legend><label><input type="checkbox">AFA</label></fieldset>'
    : "";
  const html = `<!doctype html><style>
    *{box-sizing:border-box}body,form,fieldset,section,ul{margin:0;padding:0}
    li{padding:5px 12px}fieldset{height:48px}section{height:30px}
  </style><main><header>Provas${simulation}</header>${former}
    <form>${group}<label>Pesquisar<input></label></form>
    <ul><li>Caderno de prova</li></ul></main>`;
  await page.route(`${origin}/provas`, (route) =>
    route.fulfill({ contentType: "text/html; charset=utf-8", body: html }),
  );
  await page.goto(`${origin}/provas`);
}

test("o endereço do arquivo preserva todo filtro efetivo e a âncora", () => {
  const key = (search: string) =>
    archiveLocation(new URL(`https://atlas.example/provas${search}`));
  expect(key("?anos=&busca=")).toBe(key(""));
  expect(key("?instituicoes=enem,afa")).toBe(
    key("?instituicoes=afa&instituicoes=enem"),
  );
  for (const query of ["?busca=Fuvest", "?anos=2027", "?pagina=2", "?extra=", "#fim"]) {
    expect(key(query)).not.toBe(key(""));
  }
});
