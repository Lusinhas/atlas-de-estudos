import { expect, test } from "@playwright/test";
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
  expect(after).toHaveLength(5);
  expect(after.find((item) => item.name === "Abrir opções")?.state).toBe(
    "popover=true",
  );
  await after.find((item) => item.name === "Aprovado")?.locator.click();
  await after.find((item) => item.name === "Grupos")?.locator.selectOption(["a", "b"]);
  const selected = await discover(page);
  expect(selected.find((item) => item.name === "Aprovado")?.checked).toBe(true);
  expect(selected.find((item) => item.name === "Grupos")?.value).toBe('["a","b"]');
  expect(selected.find((item) => item.name === "Resposta")?.state).toBe(
    "selected=true",
  );
});
