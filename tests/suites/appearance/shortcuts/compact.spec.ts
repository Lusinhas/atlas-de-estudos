import { expect, type Page, test } from "@playwright/test";
import { compareApprovedPage } from "~/appearance/approved";

async function open(page: Page, old: boolean) {
  const origin = old ? "https://referencia.test/" : "https://candidata.test/";
  const shape = old
    ? "M3 4h13v9H4a1 1 0 0 1-1-1Z"
    : "M3.8 9.7a8.4 8.4 0 0 1 14.5-3.9L21 8.9m0-5.6v5.6h-5.6M20.2 14.3a8.4 8.4 0 0 1-14.5 3.9L3 15.1m0 5.6v-5.6h5.6";
  await page.setViewportSize({ width: 390, height: 320 });
  await page.route(origin, (route) =>
    route.fulfill({
      contentType: "text/html; charset=utf-8",
      body: `<style>body{margin:0}header>div{display:flex;justify-content:end;gap:4px}
    header a{display:grid;place-content:center;box-sizing:border-box;width:39px;height:39px;background:#ddd}
    .utility.sync{display:flex;align-items:center;width:93px}
    .sync svg{width:15px;height:19px}svg{fill:none;stroke:currentColor}
    </style><header><div class="${old ? "utilities" : "mast-tools"}">
    <a href="/caderno">A</a><a class="${old ? "utility sync" : "devices"}"
      href="/sincronizar" aria-label="Sincronizar aparelhos">
    <svg width="19" height="19" viewBox="0 0 24 24"><path d="${shape}" stroke-width="${old ? 1.65 : 1.7}"/></svg>
    ${old ? '<span class="utilityLabel">Sincronizar</span>' : ""}</a></div></header><main>Curso</main>`,
    }),
  );
  await page.goto(origin);
}

test("o atalho compacto explica o deslocamento do caderno e continua acusando outra cor no símbolo", async ({
  page,
  context,
}, info) => {
  const other = await context.newPage();
  await Promise.all([open(page, true), open(other, false)]);
  const verified = await compareApprovedPage(page, other, info.outputPath("compacto"));
  expect(verified.issues).toEqual([]);
  expect(verified.expectedDifferences?.[0].reason).toContain("39 pixels");
  expect(verified.normalized?.different).toBe(0);
  expect(
    await page.locator(".sync").evaluate((node) => node.getBoundingClientRect().width),
  ).toBe(93);
  await expect(page.locator(".utilityLabel")).toBeVisible();

  await other.locator("path").evaluate((path) => path.setAttribute("stroke", "red"));
  const recolored = await compareApprovedPage(page, other, info.outputPath("cor"));
  expect(recolored.normalized?.different).toBeGreaterThan(0);
  expect(recolored.issues).toContainEqual(
    expect.stringContaining("atalho compacto: página inteira"),
  );
});
