import { expect, type Page, test } from "@playwright/test";
import { compareAutoLayout } from "~/appearance/parity/geometry";

const former = `<section aria-labelledby="exam-boards">
  <h2 id="exam-boards">Escolha uma instituição</h2>
  <a href="/provas?instituicoes=afa">AFA</a>
</section>`;
const current = `<fieldset><legend>Filtrar por instituição</legend>
  <a href="/provas" aria-current="true">Todas</a>
  <label><input type="checkbox" name="instituicoes" value="afa"><svg aria-hidden="true"></svg>AFA</label>
</fieldset>`;
const styles = `
  body {height: 1400px; margin: 0;}
  fieldset a, fieldset label {
    display: inline-flex; width: 50px; height: 44px;
    color: #344c72; background: #fff; border: 1px solid #b5c7df; border-radius: 8px;
  }
  fieldset a {color: #1e408b; background: #e5edff; border-color: #6d8acc;}
  label input, label svg {position: absolute; opacity: 0;}
  #outside {position: absolute; top: 1200px; width: 1px; height: 1px;}
`;

test("só reconhece a troca de papel comprovada e mantém cores e pixels bloqueantes", async ({
  page,
  context,
}, info) => {
  const other = await context.newPage();
  await Promise.all([
    install(page, "referencia", former),
    install(other, "candidata", current),
  ]);
  await other.locator("#outside").evaluate((node: HTMLElement) => {
    node.style.backgroundColor = "rgb(254, 255, 255)";
  });

  const result = await compareAutoLayout(page, other, info.outputPath("grupo"));
  expect(result.board?.institutions).toEqual(["AFA"]);
  expect(result.expectedDifferences).toEqual([
    expect.objectContaining({
      issue: expect.stringContaining("/h2:Escolha uma instituição#"),
    }),
    expect.objectContaining({ issue: expect.stringContaining("/a:AFA#") }),
  ]);
  expect(result.issues).not.toContainEqual(
    expect.stringMatching(/^componente ausente na candidata: .*\/a:AFA#/),
  );
  expect(result.issues).toContainEqual(expect.stringContaining("página inteira:"));
  expect(result.pageRaster.maps.some(({ tile }) => tile.y === 1024)).toBe(true);

  await other.locator("label").evaluate((node: HTMLElement) => {
    node.style.color = "red";
  });
  const rejected = await compareAutoLayout(page, other, info.outputPath("cor"));
  expect(rejected.expectedDifferences).toBeUndefined();
  expect(rejected.issues).toContainEqual(
    expect.stringContaining("AFA: color esperado"),
  );
  expect(rejected.issues).toContainEqual(expect.stringContaining("/a:AFA#"));
});

async function install(page: Page, side: string, markup: string) {
  const url = `https://${side}.test/provas`;
  await page.route(url, (route) =>
    route.fulfill({
      contentType: "text/html; charset=utf-8",
      body: `<!doctype html><style>${styles}</style><main>${markup}</main><span id="outside"></span>`,
    }),
  );
  await page.goto(url);
}
