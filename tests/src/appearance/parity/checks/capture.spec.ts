import { expect, test } from "@playwright/test";
import { compareRegion } from "~/appearance/parity/capture";

import { control, surface } from "./surface";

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

  expect(await compare()).toEqual({
    issues: [],
    pixels: { total: 7680, different: 0, ratio: 0 },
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
