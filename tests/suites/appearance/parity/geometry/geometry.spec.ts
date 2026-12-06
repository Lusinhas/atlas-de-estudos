import { expect, test } from "@playwright/test";
import { surface } from "~/appearance/parity/checks/surface";
import { describe } from "~/appearance/parity/discovery/description";
import { compareAutoLayout } from ".";
import { observeAnchors } from "./anchors";
import { compareAnchors } from "./compare";

test("sinaliza um risco ausente mesmo com as mesmas caixas e texto", async ({
  context,
  page,
}, info) => {
  const other = await context.newPage();
  const article = "<main><h2>Notas</h2><button>Concluir</button></main>";
  const css =
    "main{width:320px;position:relative}h2,button{margin:0;width:240px;height:40px}button{margin-top:24px}";
  const line =
    "main::after{content:'';position:absolute;top:52px;left:0;width:240px;border-top:1px solid #25395c}";
  await Promise.all([
    surface(page, "referencia", article, css + line),
    surface(other, "candidata", article, css),
  ]);
  const prefix = info.outputPath("layout");
  const missing = await compareAutoLayout(page, other, prefix);
  expect(missing.layout.pairedGaps).toBe(1);
  expect(missing.pixels?.ratio).toBeLessThan(0.01);
  expect(missing.issues).toContainEqual(expect.stringContaining("faixa divisória"));

  await other.addStyleTag({ content: `${line}button{margin-top:28px}` });
  const moved = await compareAutoLayout(page, other, prefix);
  expect(moved.issues).toContainEqual(expect.stringContaining("24.00 → 28.00 px"));
});

test("compara a pintura do controle mesmo quando o ícone é decorativo", async ({
  context,
  page,
}, info) => {
  const other = await context.newPage();
  const control =
    '<button class="control">Buscar<span aria-hidden="true"></span></button>';
  const icon =
    ".control{display:flex;gap:12px;justify-content:center}.control span{width:16px;height:16px;background:#345696}";
  await Promise.all([
    surface(page, "referencia", control, icon),
    surface(
      other,
      "candidata",
      control,
      `${icon}.control span{background:transparent}`,
    ),
  ]);

  const changed = await compareAutoLayout(page, other, info.outputPath("icone"));
  expect(changed.pixels?.ratio).toBeLessThan(0.01);
  expect(changed.issues).toContainEqual(
    expect.stringContaining("aparência de /button:Buscar"),
  );
});

test("o nome da aba preserva a identidade quando há uma segunda camada decorativa", async ({
  page,
}) => {
  await page.setContent('<nav><a href="/aulas">Aulas</a></nav>');
  const keys = async () => (await observeAnchors(page)).anchors.map((node) => node.key);
  const expected = await keys();
  await page.locator("a").evaluate((link) => {
    link.insertAdjacentHTML("beforeend", '<span aria-hidden="true" inert>Aulas</span>');
  });
  expect(await keys()).toEqual(expected);
  expect((await page.locator("a").evaluateAll(describe))?.name).toBe("Aulas");
  await page.locator("a").evaluate((link) => {
    link.replaceChildren("Questões");
  });
  expect(await keys()).not.toEqual(expected);
});

test("reconhece a região de busca nativa e o formulário de busca equivalente", async ({
  page,
}) => {
  const form = '<form action="/busca"><input name="busca"></form>';
  const picks = () =>
    observeAnchors(page).then(({ anchors }) =>
      anchors.filter(({ key }) => key.includes("/search:")).map(({ key }) => key),
    );

  await page.setContent(`<header><search>${form}</search></header>`);
  const landmarks = await picks();
  expect(landmarks).toEqual(["header:/search:#0"]);

  await page.setContent(
    `<header>${form.replace("<form", '<form role="search"')}</header>`,
  );
  expect(await picks()).toEqual(landmarks);

  await page.setContent(`<header>${form}</header>`);
  expect(await picks()).toEqual([]);
});

test("pareia o select pelo rótulo e compara as opções independentemente", async ({
  context,
  page,
}) => {
  const other = await context.newPage();
  const select =
    '<select id="banca" style="width:180px"><option>Todas as opções</option><option>BL</option></select>';
  await page.setContent(`<main><label for="banca">Instituição</label>${select}</main>`);
  await other.setContent(
    `<main><label>Instituição<span aria-hidden="true">*</span>${select}</label></main>`,
  );

  for (const side of [page, other]) {
    const field = side.getByRole("combobox", { name: "Instituição", exact: true });
    await expect(field).toHaveCount(1);
    await field.selectOption({ label: "BL" });
  }

  const before = await observeAnchors(page);
  const after = await observeAnchors(other);
  const key = "main:/select:Instituição#0";
  expect(before.anchors.map((item) => item.key)).toContain(key);
  expect(after.anchors.find((item) => item.key === key)?.options).toEqual(
    before.anchors.find((item) => item.key === key)?.options,
  );
  expect(compareAnchors(before, after)).toEqual([]);

  await other
    .locator("option")
    .first()
    .evaluate((option) => {
      option.textContent = "Outra opção";
    });
  expect(compareAnchors(before, await observeAnchors(other))).toEqual([
    `opções diferentes em ${key}`,
  ]);
});
