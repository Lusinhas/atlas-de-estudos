import { expect, test } from "@playwright/test";
import { surface } from "~/appearance/parity/checks/surface";
import { compareGap } from "./distance";
import { compareDivider } from "./divider";

const pair =
  '<section id="first">Anotações</section><button id="next">Concluir</button>';
const style =
  "#first,#next{display:block;width:160px;height:56px}#next{margin-top:24px}";

test("mede o espaço relativo sem confundir o deslocamento conjunto das caixas", async ({
  page,
  context,
}) => {
  const other = await context.newPage();

  await Promise.all([
    surface(page, "referencia", pair, style),
    surface(other, "candidata", pair, `${style}body{padding-top:40px}`),
  ]);
  const anchors = (p: typeof page) => ({
    before: p.locator("#first"),
    after: p.locator("#next"),
  });
  const compare = () => compareGap(anchors(page), anchors(other));
  expect((await compare()).distance).toEqual({
    reference: 24,
    candidate: 24,
    delta: 0,
  });

  await other.locator("#next").evaluate((node) => {
    node.style.marginTop = "26px";
  });
  const changed = await compare();
  expect(changed.issues.at(0)).toContain("diferença de 2.00 px");
  expect(changed.distance).toEqual({ reference: 24, candidate: 26, delta: 2 });
});

test("detecta a divisória ausente e aceita a mesma faixa pintada por um pseudoelemento", async ({
  page,
  context,
}, info) => {
  const other = await context.newPage();
  const wrapper = `<article id="frame">${pair}</article>`;
  const paint = `${style}#frame{position:relative;width:160px}`;
  const line =
    "#frame::after{content:'';position:absolute;left:0;right:0;top:66px;border-top:1px solid #21365a}";
  const equivalent =
    "#first::after{content:'';position:absolute;left:0;right:0;top:66px;height:1px;background:#21365a}";
  await Promise.all([
    surface(page, "referencia", wrapper, paint + line),
    surface(other, "candidata", wrapper, paint + equivalent),
  ]);
  const anchors = (p: typeof page) => ({
    before: p.locator("#first"),
    after: p.locator("#next"),
  });
  const compare = () =>
    compareDivider(anchors(page), anchors(other), info.outputPath("divisoria"));
  expect((await compare()).issues).toEqual([]);

  await other.locator("#next").evaluate((node) => {
    node.style.backgroundColor = "rebeccapurple";
  });
  expect((await compare()).issues).toEqual([]);

  await other.locator("#frame").evaluate((node) => {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync("#first::after{display:none}");
    node.ownerDocument.adoptedStyleSheets.push(sheet);
  });
  expect((await compareGap(anchors(page), anchors(other))).issues).toEqual([]);
  const missing = await compare();
  expect(missing.issues).toHaveLength(1);
  expect(missing.divider?.changedRows).toEqual([10]);
});
