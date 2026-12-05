import { expect, test } from "@playwright/test";
import { compareRegion } from "~/appearance/capture";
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

  const geometry = () =>
    right.evaluate((node) => {
      const box = node.getBoundingClientRect();
      return [
        box.left + scrollX,
        box.top + scrollY,
        box.width,
        box.height,
        document.adoptedStyleSheets.length,
      ];
    });
  const original = await geometry();

  expect(await compare()).toEqual({
    issues: [],
    pixels: { total: 7680, different: 0, ratio: 0 },
  });
  expect(await geometry()).toEqual(original);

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

test("alinhar subpixels preserva as diferenças de desenho do ícone", async ({
  page,
  context,
}, info) => {
  const other = await context.newPage();
  const icon = `<button class="control" aria-label="Continuar">
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <path d="M2 2h20v20H2z"/></svg></button>`;
  const [left, right] = await Promise.all([
    surface(page, "referencia", icon, "body{padding:8.25px}"),
    surface(other, "candidata", icon, "body{padding:42.75px}"),
  ]);
  const compare = () => compareRegion(left, right, info.outputPath("icone"));

  const prefix = info.outputPath("eixo-fracionario");

  expect((await compare()).pixels?.different).toBe(0);
  const moved = await compareRegion(left, right, prefix, { horizontal: true });
  expect(moved.issues).toEqual(["posição horizontal da região: 8.25px e 42.75px"]);

  await right.locator("path").evaluate((path) => {
    path.setAttribute("d", "M2 2h20L2 22z");
  });
  const changed = await compare();

  expect(changed.pixels?.ratio).toBeGreaterThan(0.01);
  expect(changed.issues.join(" ")).toContain("dos pixels diferem");
});
