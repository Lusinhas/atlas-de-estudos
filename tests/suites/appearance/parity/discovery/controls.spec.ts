import { expect, test } from "@playwright/test";
import { perform, stepsFor } from "~/appearance/parity/exploration/actions";
import { discover, pairControls } from ".";
import { describe } from "./description";

test("ignora controles que a navegação retirou entre a descoberta e a descrição", async ({
  page,
}) => {
  await page.setContent(`
    <section aria-labelledby="equipe">
      <h2 id="equipe">Área da equipe</h2>
      <button aria-labelledby="equipe" popovertarget="menu">Abrir</button>
      <div id="menu" popover></div>
    </section>
  `);
  const current = await page.locator("button").evaluateAll(describe);
  expect(current?.name).toBe("Área da equipe");
  expect(current?.state).toBe("popover=false");

  const previous = await page.locator("button").evaluateHandle((button) => {
    button.parentElement?.remove();
    return [button];
  });
  expect(await previous.evaluate(describe)).toBeUndefined();
  expect(await page.locator("button").evaluateAll(describe)).toBeUndefined();
  await previous.dispose();
});

test("descobre controles nativos, ações de script, shadow DOM e quadros permitidos", async ({
  page,
}) => {
  const origin = "http://127.0.0.1:18422/";
  await page.route(origin, (route) =>
    route.fulfill({ contentType: "text/html", body: "<main></main>" }),
  );
  await page.goto(origin);
  await page.setContent(`
    <label for="email">E-mail</label><input id="email" value="privado@example.test">
    <button disabled>Indisponível</button><div inert><button>Inerte</button></div>
    <button hidden>Oculto</button><label for="tipo">Formato</label>
    <select id="tipo"><option value="a">Resumo</option><option value="b">Aula</option></select>
    <details><summary>Outras ferramentas</summary><button>Exportar tabela</button></details>
    <a href="/catalogo?pagina=2&amp;token=nao-exibir#detalhe">Mais atividades</a>
    <span id="operacao">Calcular intervalo</span><div id="sombra"></div>
    <iframe title="Ferramenta local" srcdoc="<button>Abrir gráfico</button>"></iframe>
    <iframe sandbox srcdoc="<button>Isolado</button>"></iframe>
  `);
  await page.evaluate(() => {
    document.querySelector("#operacao")?.addEventListener("click", () => {
      document.body.dataset.calculated = "yes";
    });
    const root = document.querySelector("#sombra")?.attachShadow({ mode: "open" });
    const control = document.createElement("button");
    control.textContent = "Medir no gráfico";
    control.id = "operacao";
    root?.append(control);
  });
  const controls = await discover(page);
  const names = controls.map((item) => item.name);
  expect(names).toEqual(
    expect.arrayContaining([
      "E-mail",
      "Formato",
      "Outras ferramentas",
      "Calcular intervalo",
      "Medir no gráfico",
      "Mais atividades",
      "Abrir gráfico",
    ]),
  );
  expect(names).toHaveLength(7);
  expect(controls.find((item) => item.name === "E-mail")?.value).toBe("");
  expect(controls.find((item) => item.name === "Mais atividades")?.destination).toBe(
    "/catalogo?pagina=2",
  );
  await controls.find((item) => item.name === "Calcular intervalo")?.locator.click();
  expect(await page.locator("body").getAttribute("data-calculated")).toBe("yes");
  await controls.find((item) => item.name === "Outras ferramentas")?.locator.click();
  expect((await discover(page)).map((item) => item.name)).toContain("Exportar tabela");
});

test("pareia identidades repetidas por contexto e denuncia mudanças de destino ou estado", async ({
  page,
}) => {
  const block = (name: string) =>
    `<section aria-label="${name}"><button>Estudar</button></section>`;
  const form = (open: boolean) => `<button aria-expanded="${open}">Índice</button>`;
  await page.setContent(
    block("Biologia") +
      block("História") +
      form(false) +
      '<a href="http://example.test/origem">Abrir</a><button>Anterior</button>',
  );
  const first = await discover(page);
  await page.setContent(
    block("História") +
      block("Biologia") +
      form(true) +
      '<a href="http://example.test/externo">Abrir</a><button>Adicionar</button>',
  );
  const second = await discover(page);
  const { pairs, issues } = pairControls(first, second);
  const repeated = pairs.filter((pair) => pair.reference.name === "Estudar");
  expect(repeated).toHaveLength(2);
  for (const { reference, candidate } of repeated) {
    expect(reference.context).toBe(candidate.context);
  }
  expect(pairs.some((pair) => pair.reference.name === "Abrir")).toBe(false);
  expect(issues).toEqual(
    expect.arrayContaining([
      expect.stringContaining("destino"),
      expect.stringContaining("estado"),
      expect.stringContaining("Anterior"),
      expect.stringContaining("Adicionar"),
    ]),
  );
});

test("o painel aberto revela as escolhas e a redescoberta acompanha seu estado", async ({
  page,
}) => {
  await page.setContent(`
    <button popovertarget="painel">Abrir opções</button>
    <div id="painel" popover>
      <label for="aprovado">Aprovado</label><input type="checkbox" id="aprovado" style="opacity:0">
      <label for="copia">Guardar cópia</label><input type="checkbox" id="copia" style="display:none">
      <input aria-label="Quantidade" type="range" value="4">
      <div role="tab" aria-selected="true" tabindex="0">Resposta</div>
      <label for="grupo">Grupos</label>
      <select id="grupo" multiple><option>a</option><option>b</option></select>
    </div>
  `);
  const before = await discover(page);
  expect(before).toHaveLength(1);
  await before[0].locator.click();
  const after = await discover(page);
  expect(after).toHaveLength(6);
  expect(after.find((item) => item.name === "Abrir opções")?.state).toBe(
    "popover=true",
  );
  const boxes = after.filter((control) => control.type === "checkbox");
  expect(boxes.map((control) => control.name)).toEqual(["Aprovado", "Guardar cópia"]);
  const [transparent, hidden] = boxes;
  for (const control of boxes) {
    const menu = Array.from(
      await stepsFor({ candidate: control }, () => {}),
      (step) => step.operation,
    );
    expect(menu).toContain("click");
    expect(menu.includes("space")).toBe(control === transparent);
  }
  await perform(transparent, "focus");
  await expect(transparent.source).toBeFocused();
  await perform(transparent, "space");
  await expect(transparent.source).toBeChecked();
  await perform(hidden, "click");
  await expect(hidden.source).toBeChecked();
  await after.find((item) => item.name === "Grupos")?.locator.selectOption(["a", "b"]);
  const selected = await discover(page);
  expect(selected.find((item) => item.name === "Aprovado")?.checked).toBe(true);
  expect(selected.find((item) => item.name === "Grupos")?.value).toBe('["a","b"]');
  expect(selected.find((item) => item.name === "Resposta")?.state).toBe(
    "selected=true",
  );
});

test("distingue campos homônimos quando os grupos mudam de posição e contêiner", async ({
  page,
}) => {
  const form = (name: string) =>
    `<form method="post"><h3>${name}</h3><label>Nome do aparelho<input></label></form>`;
  const fields = (names: string[]) => names.map(form).join("");
  await page.setContent(
    `<main><section><h2>Caderno</h2>${fields(["Primeiro", "Anterior", "Existente"])}</section></main>`,
  );
  const original = await discover(page);
  await page.setContent(
    `<main>${fields(["Existente", "Adicional", "Primeiro"])}</main>`,
  );
  const { pairs, issues } = pairControls(original, await discover(page));
  expect(
    pairs.map(({ reference, candidate }) => [reference.group, candidate.group]),
  ).toEqual([
    ["Primeiro", "Primeiro"],
    ["Existente", "Existente"],
  ]);
  expect(issues).toEqual([
    expect.stringMatching(/ausente.*Anterior/),
    expect.stringMatching(/extra.*Adicional/),
  ]);
});

test("o contêiner com evento próprio e o link interno mantêm identidades distintas", async ({
  page,
}) => {
  await page.setContent(
    '<div id="trilho"><a href="https://example.test/curso">Estudar</a></div><search tabindex="-1" onpointerdown="this.focus()"><input type="search" aria-label="Busca"><input aria-label="Consulta anterior" readonly></search>',
  );
  await page.locator("#trilho").evaluate((rail) => {
    rail.addEventListener("pointerdown", () => rail.setAttribute("data-usado", ""));
  });
  const controls = await discover(page);
  const links = controls.filter(({ role }) => role === "link");
  expect(links.map(({ name }) => name)).toEqual(["Estudar"]);
  const rail = controls.find(({ tag }) => tag === "div");
  expect(rail?.role).toBe("generic");
  const operations = async (candidate: (typeof controls)[number] | undefined) =>
    Array.from(await stepsFor({ candidate }, () => {}), (step) => step.operation);
  const railActions = await operations(rail);
  expect(railActions).toContain("click");
  expect(railActions).not.toContain("enter");
  const landmark = controls.find(({ tag }) => tag === "search");
  expect(landmark?.name).toBe("");
  const regionActions = await operations(landmark);
  expect(regionActions).toContain("focus");
  expect(regionActions).not.toContain("fill");
  expect(await operations(controls.find(({ name }) => name === "Busca"))).toContain(
    "fill",
  );
  const readOnlyActions = await operations(
    controls.find(({ name }) => name === "Consulta anterior"),
  );
  expect(readOnlyActions).toContain("focus");
  expect(readOnlyActions).not.toContain("fill");

  await page.setContent(
    '<section aria-label="Portal"><a href="https://example.test/curso">Ler curso</a></section>',
  );
  const current = await discover(page);
  const result = pairControls(links, current);
  expect(result.pairs).toHaveLength(1);
  expect(result.issues).toEqual([expect.stringMatching(/nome acessível, contexto/)]);
});
