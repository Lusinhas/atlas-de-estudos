import { expect, test } from "@playwright/test";
import { compareRegion } from "~/appearance/capture";
import { inspectScreen } from "~/appearance/parity/run/page";

import { control, surface } from "./surface";

test("fotografa o conteúdo da página quando a consulta inicial termina", async ({
  page,
  context,
}, info) => {
  const other = await context.newPage();
  const origins = ["https://referencia.test", "https://candidata.test"];
  const grade = '<section style="height:2000px"><h2>Etapas do curso</h2></section>';
  const sessions = [page, other].map((page, side) => ({ page, origin: origins[side] }));

  for (const [side, session] of sessions.entries()) {
    const loading =
      '<p role="status">Consultando o estado desta disciplina no caderno…</p>';
    const script = `fetch("/grade").then(r => r.text()).then(html => {
      document.querySelector("main p").outerHTML = html;
    })`;
    await session.page.route(`${session.origin}/estudos`, (route) =>
      route.fulfill({
        contentType: "text/html; charset=utf-8",
        body: `<main><h1>Curso</h1>${side ? grade : loading}</main>${
          side ? "" : `<script>${script}</script>`
        }`,
      }),
    );
  }
  await page.route(`${origins[0]}/grade`, async (route) => {
    await Bun.sleep(400);
    await route.fulfill({ contentType: "text/html", body: grade });
  });
  const results = await inspectScreen(
    sessions,
    {
      name: "curso",
      path: "/estudos",
      regions: [{ name: "etapas", selector: "main h2" }],
    },
    info.outputPath("hidratacao"),
  );
  expect(results.map((result) => result.issues)).toEqual([[], []]);
  expect(results[0]).toMatchObject({ raster: { different: 0, complete: true } });
});

test("a comparação ignora nomes internos e posição e identifica perdas de semântica e estilo", async ({
  context,
  page,
}, info) => {
  const other = await context.newPage();
  const second =
    '<button class="control" id="new"><span>Continuar</span><i hidden>privado</i></button>';
  const [left, right] = await Promise.all([
    surface(
      page,
      "referencia",
      '<button class="control"><span>Continuar</span><span inert aria-hidden="true" style="position:absolute;clip-path:inset(100%)">Continuar</span></button>',
    ),
    surface(other, "candidata", second, "body{padding:900px 0 0 32px}"),
  ]);
  const prefix = info.outputPath("controle");
  const compare = () => compareRegion(left, right, prefix);

  expect(await compare()).toMatchObject({
    issues: [],
    pixels: { total: 7680, different: 0, ratio: 0 },
    raster: { different: 0 },
  });
  await right.locator("span").evaluate((node) => {
    node.textContent = "Avançar";
  });

  expect((await compare()).issues).toContain("o texto visível da região mudou");
  await right.locator("span").evaluate((node) => {
    node.textContent = "Continuar";
  });
  await right.evaluate((node) => node.setAttribute("aria-label", "Acessar"));

  expect((await compare()).issues).toEqual(["a semântica acessível da região mudou"]);
  await right.evaluate((node) => {
    node.style.backgroundColor = "red";
  });
  const changed = await compare();

  expect(changed.pixels?.ratio).toBeGreaterThan(0.01);
  expect(changed.issues.join(" ")).toContain("background");
  expect(await Bun.file(`${prefix}-diff.png`).exists()).toBe(true);
});

test("dimensões alteradas, autorreferência e regiões ambíguas ou vazias falham", async ({
  context,
  page,
}, info) => {
  const other = await context.newPage();
  const [left, right] = await Promise.all([
    surface(page, "referencia", control),
    surface(other, "candidata", control, ".control{width:180px}"),
  ]);
  const prefix = info.outputPath("controle");
  const compare = () => compareRegion(left, right, prefix);

  expect((await compare()).issues.join(" ")).toContain("dimensões da região");
  expect((await compareRegion(left, left, prefix)).issues).toHaveLength(1);
  await right.evaluate((node) => node.after(node.cloneNode(true)));

  expect((await compare()).issues.join(" ")).toContain("uma única região");
  await other.setContent('<div class="control" style="height:40px;width:180px"></div>');

  expect((await compare()).issues.join(" ")).toContain("região vazia");
});
