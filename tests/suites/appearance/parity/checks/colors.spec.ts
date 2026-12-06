import { expect, test } from "@playwright/test";
import { compareRegion } from "~/appearance/capture";
import { compareAutoLayout } from "~/appearance/parity/geometry";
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

  expect(await compare()).toMatchObject({
    issues: [],
    pixels: { total: 7680, different: 0, ratio: 0 },
    raster: { different: 0 },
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

test("cores de um descendente, pseudoelemento e SVG são comparadas abaixo do limite raster", async ({
  page,
  context,
}, info) => {
  const other = await context.newPage();
  const icon =
    '<svg width="10" height="10" aria-hidden="true"><path d="M1 1h8v8H1z"/></svg>';
  const ui = `<button class="control"><span class="label">Continuar</span>${icon}</button>`;
  const style =
    ".control{width:320px;height:200px}.control .label{border-bottom:1px solid rgb(34 51 68);color:#234}" +
    ".control::after{content:'';width:10px;height:4px;background:linear-gradient(red,blue)}" +
    ".control svg{fill:#234;stroke:#fff;stroke-width:1}" +
    ".control .label{box-shadow:inset 0 -1px #334455}" +
    ".control::before{content:'';display:none;background:#aabbcc}";
  const [left, right] = await Promise.all([
    surface(page, "referencia", ui, style),
    surface(
      other,
      "candidata",
      ui
        .replace(
          '<span class="label">',
          '<span style="display:contents"><span class="label">',
        )
        .replace("</span>", "</span></span>"),
      style,
    ),
  ]);
  const compare = () => compareRegion(left, right, info.outputPath("cores"));
  expect((await compare()).issues).toEqual([]);

  await other.addStyleTag({
    content:
      ".control .label{border-bottom-color:rgb(35 51 68);color:#233345}" +
      ".control::after{background:linear-gradient(#ff0100,blue)}" +
      ".control svg{fill:#233345;stroke:#feffff}" +
      ".control .label{box-shadow:inset 0 -1px #344455}" +
      ".control::before{background:#bbccdd}",
  });
  const result = await compare();
  expect(result.pixels?.ratio).toBeLessThan(0.01);
  expect(result.issues).toEqual(
    expect.arrayContaining([
      expect.stringContaining("border-bottom-color: #223344 → #233344"),
      expect.stringContaining("color: #223344 → #233345"),
      expect.stringContaining("::after, background-image: #ff0000, #0000ff → #ff0100"),
      expect.stringContaining("svg path, fill: #223344 → #233345"),
      expect.stringContaining("svg path, stroke: #ffffff → #feffff"),
      expect.stringContaining("box-shadow: #334455 → #344455"),
    ]),
  );
  expect(result.issues.join(" ")).not.toContain("::before");
});

test("compara a cor alfa pintada no foco visível sem denunciar sintaxe equivalente", async ({
  page,
  context,
}, info) => {
  const other = await context.newPage();
  const style =
    ".control:focus-visible{outline:2px solid rgba(51,102,153,.8);outline-offset:-3px}";
  const [left, right] = await Promise.all([
    surface(page, "referencia", control, style),
    surface(
      other,
      "candidata",
      control,
      style.replace("rgba(51,102,153,.8)", "#336699cc"),
    ),
  ]);
  await Promise.all([page.keyboard.press("Tab"), other.keyboard.press("Tab")]);
  const compare = () => compareRegion(left, right, info.outputPath("foco"));
  expect((await compare()).issues).toEqual([]);

  await other.addStyleTag({
    content: ".control:focus-visible{outline-color:#336699cd}",
  });
  expect((await compare()).issues).toContainEqual(
    expect.stringContaining("outline-color: #336699cc →"),
  );
});

test("a comparação do estado alcançado sinaliza a borda de um pixel no botão focado", async ({
  page,
  context,
}, info) => {
  const other = await context.newPage();
  const apply = ".control:focus-visible{outline:none;border-bottom:1px solid #223344}";
  await Promise.all([
    surface(page, "referencia", control, apply),
    surface(other, "candidata", control, apply.replace("#223344", "#233344")),
  ]);
  await Promise.all([page.keyboard.press("Tab"), other.keyboard.press("Tab")]);

  await expect(other.getByRole("button")).toHaveCSS(
    "border-bottom-color",
    "rgb(35, 51, 68)",
  );
  const result = await compareAutoLayout(page, other, info.outputPath("estado"));
  expect(result.pixels?.ratio).toBeLessThan(0.01);
  expect(result.issues).toContainEqual(
    expect.stringContaining("border-bottom-color: #223344 → #233344"),
  );
});

test("um hover de aula distingue o fundo da linha, o título, o número e a ação", async ({
  page,
  context,
}, info) => {
  const other = await context.newPage();
  const lesson = `<article class="control"><h2>Frações</h2><span class="number">01</span>
  <span class="action"><span>Abrir aula</span></span></article>`;
  const base =
    ".control{width:280px;height:100px;color:#222;background:white}" +
    ".control h2{font-size:14px;margin:0}.control .action{border:1px solid transparent}";
  const old =
    ".control:hover h2{color:#2244aa}.control:hover .action{background:#cceeff}";
  const changed =
    ".control:hover{background:#ddeeff}.control:hover .number{color:#556677}";
  const [left, right] = await Promise.all([
    surface(page, "referencia", lesson, base + old),
    surface(other, "candidata", lesson, base + changed),
  ]);
  await Promise.all([left.hover(), right.hover()]);
  const result = await compareAutoLayout(page, other, info.outputPath("linha"));
  expect(result.issues).toEqual(
    expect.arrayContaining([
      expect.stringContaining("background-color: #ffffff → #ddeeff"),
      expect.stringContaining("h2 «Frações», color: #2244aa → #222222"),
      expect.stringContaining("«01», color: #222222 → #556677"),
      expect.stringContaining("«Abrir aula», background-color: #cceeff → #ddeeff"),
    ]),
  );
});
