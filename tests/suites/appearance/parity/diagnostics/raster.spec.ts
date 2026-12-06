import { expect, test } from "@playwright/test";
import { PNG } from "pngjs";
import { compareRegion } from "~/appearance/capture";
import { surface } from "~/appearance/parity/checks/surface";
import { compareAutoLayout } from "~/appearance/parity/geometry";
import { inspectScreen } from "~/appearance/parity/run/page";
import { saveRaster } from "~/appearance/raster";
import { extent, tile, tileReader } from "~/appearance/raster/tile";
import { paintCanvas } from ".";

test("preserva as linhas de um pixel nos limites das faixas e no fim da página", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 256 });
  await page.setContent(
    '<body style="margin:0"><canvas style="display:block" width="8" height="2201"></canvas></body>',
  );
  const rows = [511, 512, 2047, 2048, 2200];
  await page.locator("canvas").evaluate((canvas, rows) => {
    const brush = (canvas as HTMLCanvasElement).getContext("2d");
    if (!brush) throw new Error("Canvas 2D indisponível");
    for (const [index, row] of rows.entries()) {
      brush.fillStyle = `rgb(${index + 1} 90 70)`;
      brush.fillRect(7, row, 1, 1);
    }
  }, rows);

  const size = await extent(page);
  const read = tileReader(page, size, "disabled");
  for (const [index, row] of rows.entries()) {
    const top = row - (row % tile.height);
    const band = await read(0, top);
    const offset = 4 * ((row - top) * band.width + 7);
    expect(Array.from(band.data.subarray(offset, offset + 4))).toEqual([
      index + 1,
      90,
      70,
      255,
    ]);
    expect(band.height).toBe(Math.min(tile.height, size.height - top));
  }
});

test("registra um canal alfa diferente sem depender da severidade da cor", async () => {
  const before = new PNG({ width: 1, height: 1 });
  before.data.set([52, 90, 120, 120]);
  const after = new PNG({ width: 1, height: 1 });
  after.data.set([52, 90, 120, 121]);
  const path = test.info().outputPath("alfa.png");
  const result = await saveRaster(before, after, path);

  expect(result).toMatchObject({
    total: 1,
    different: 1,
    channels: [0, 0, 0, 1],
    severity: [1, 0, 0],
    largestDelta: 1,
    bounds: { x: 0, y: 0, width: 1, height: 1 },
  });
  const map = PNG.sync.read(Buffer.from(await Bun.file(path).arrayBuffer()));
  expect(map.data[3]).toBe(255);
});

test("o recorte detecta a pintura de um pixel de canvas sem mudança de estilo", async ({
  context,
  page,
}, info) => {
  const other = await context.newPage();
  const markup =
    '<article class="control">Aula<canvas width="1" height="1"></canvas></article>';
  const [left, right] = await Promise.all([
    surface(page, "referencia", markup),
    surface(other, "candidata", markup),
  ]);
  await Promise.all([paintCanvas(page, 72), paintCanvas(other, 73)]);

  const result = await compareRegion(left, right, info.outputPath("regiao"));
  expect(result.pixels?.different).toBe(0);
  expect(result.raster).toMatchObject({ different: 1, channels: [1, 0, 0, 0] });
  expect(result.issues).toContainEqual(
    expect.stringContaining("1 de 7680 pixels RGBA"),
  );
});

test("a página inteira encontra um pixel de um canal fora das âncoras e da janela", async ({
  context,
  page,
}, info) => {
  const other = await context.newPage();
  const markup =
    '<main><h1>Aula</h1><button>Continuar</button></main><canvas width="1" height="1"></canvas>';
  const css = "canvas{position:absolute;left:35px;top:1234px}";
  await Promise.all([
    surface(page, "referencia", markup, css),
    surface(other, "candidata", markup, css),
  ]);
  await Promise.all([paintCanvas(page, 72), paintCanvas(other, 73)]);

  const result = await compareAutoLayout(page, other, info.outputPath("pagina"));
  expect(result.raster.different).toBe(0);
  expect(result.pageRaster).toMatchObject({
    complete: true,
    different: 1,
    channels: [1, 0, 0, 0],
    bounds: { x: 35, y: 1234, width: 1, height: 1 },
  });
  expect(result.pageRaster.maps[0]?.tile.y).toBe(1024);
  expect(result.issues).toContainEqual(expect.stringContaining("página inteira: 1 de"));
});

test("a captura confere a decodificação das imagens visíveis mesmo após o carregamento", async ({
  page,
}) => {
  const svg = encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="4" height="4"><rect width="4" height="4" fill="red"/></svg>',
  );
  await page.setContent(
    `<img id="eager" src="data:image/svg+xml,${svg}"><img id="quebrada" src="data:image/png;base64,Ig=="><img src="data:image/png;base64,Ig==" hidden>`,
  );
  await page.locator("#eager").evaluate(async (node: HTMLImageElement) => {
    await node.decode();
    const decode = node.decode.bind(node);
    node.decode = async () => {
      await decode();
      node.dataset.decodificada = "sim";
    };
  });
  const state = await extent(page);
  expect(state.pending).toBe(1);
  await expect(page.locator("#eager")).toHaveAttribute("data-decodificada", "sim");
});

test("uma ação dirigida mede também os pixels fora do controle e da janela", async ({
  page,
  context,
}, info) => {
  const other = await context.newPage();
  const sessions = [
    { page, origin: "https://referencia.test" },
    { page: other, origin: "https://candidata.test" },
  ];
  for (const [side, session] of sessions.entries()) {
    await session.page.route(`${session.origin}/estudos`, (route) =>
      route.fulfill({
        contentType: "text/html",
        body: `<style>body { margin:0; min-height:1600px; background:white }
      i { position:absolute;left:10px;top:1200px;width:1px;height:1px }
      main.aberto i { background:rgb(${side ? 254 : 255} 255 255) }</style>
      <main><h1>Estudos</h1><button onclick="this.parentElement.classList.add('aberto')">Abrir</button><i></i></main>`,
      }),
    );
  }

  const results = await inspectScreen(
    sessions,
    {
      name: "abertura",
      path: "/estudos",
      steps: [{ method: "click", target: "button" }],
      state: "main.aberto",
      regions: [{ name: "controle", target: "button" }],
    },
    info.outputPath("acao"),
  );
  expect(results.find((result) => result.name === "controle")?.issues).toEqual([]);
  expect(results.find((result) => result.name === "pagina-inteira")).toMatchObject({
    raster: { different: 1, bounds: { x: 10, y: 1200, width: 1, height: 1 } },
    issues: [expect.stringContaining("página inteira: 1 de")],
  });
});
