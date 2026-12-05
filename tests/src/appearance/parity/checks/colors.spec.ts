import { expect, test } from "@playwright/test";
import { compareRegion } from "~/appearance/parity/capture";
import { control, surface } from "./surface";

test("o antialiasing entre posições fracionárias preserva a comparação de cores lisas", async ({
  context,
  page,
}, info) => {
  const other = await context.newPage();
  const [left, right] = await Promise.all([
    surface(page, "referencia", control),
    surface(other, "candidata", control, "body{padding:900.5px 0 0 32.5px}"),
  ]);
  const prefix = info.outputPath("fracionaria");
  const compare = () => compareRegion(left, right, prefix);

  expect((await compare()).issues).toEqual([]);

  await right.evaluate((node) => {
    node.style.backgroundColor = "rgb(202, 238, 255)";
  });
  const change = await compare();

  expect(change.pixels?.ratio).toBeGreaterThan(0.5);
  expect(change.issues.join(" ")).toContain("background");
});

test("a posição horizontal do elemento independe da rolagem e a altura da página pode variar", async ({
  context,
  page,
}, info) => {
  const other = await context.newPage();
  const css = "body{width:2300px;padding-left:80px}";
  const [left, right] = await Promise.all([
    surface(page, "referencia", control, css),
    surface(other, "candidata", control, `${css} body{padding-top:900px}`),
  ]);
  const compare = () =>
    compareRegion(left, right, info.outputPath("eixo"), {
      horizontal: true,
    });
  await other.evaluate(() => scrollTo({ left: 32, top: 900, behavior: "instant" }));

  expect((await compare()).issues).toEqual([]);
  await other.addStyleTag({ content: "body{padding-left:92px}" });

  const moved = await compare();
  expect(moved.issues).toEqual(["posição horizontal da região: 80px e 92px"]);
  expect(moved.pixels?.different).toBe(0);
});
