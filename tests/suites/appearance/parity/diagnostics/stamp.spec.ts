import { expect, type Page, test } from "@playwright/test";
import { compareApprovedPage } from "~/appearance/approved";

async function openStamp(page: Page, historical: boolean) {
  const url = historical ? "https://antigo.test/" : "https://atual.test/";
  await page.route(url, (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<!doctype html><style>
        body { margin: 0 }
        main { padding: 32px }
        span { display: grid; place-items: center; box-sizing: border-box;
          width: 52px; height: 48px; background: #9af; border: 2px solid #123 }
        .journalStamp { transform: rotate(-6deg) }
      </style><main><div class="note-intro"><span class="${historical ? "journalStamp" : "note-icon"}"
        style="color:navy"><svg width="8" height="8">
          <rect width="8" height="8" fill="#fff"/>
          <rect id="ponto" x="2" y="2" width="1" height="1" fill="#fff"/>
        </svg></span></div></main>`,
    }),
  );
  await page.goto(url);
}

test("endireitar o selo explica a rotação e preserva diferenças de um pixel dentro do ícone", async ({
  page,
  context,
}, info) => {
  const other = await context.newPage();
  await Promise.all([openStamp(page, true), openStamp(other, false)]);
  const original = page.locator(".journalStamp");
  const upright = await compareApprovedPage(page, other, info.outputPath("orientacao"));
  expect(upright.raster.different).toBeGreaterThan(1);
  expect(upright.issues).toEqual([]);
  expect(upright.normalized).toMatchObject({ different: 0, complete: true });
  expect(upright.expectedDifferences?.[0].issue).toContain("orientação do selo");
  await expect(original).toHaveAttribute("style", "color:navy");

  await other
    .locator("#ponto")
    .evaluate((node) => node.setAttribute("fill", "#feffff"));
  const result = await compareApprovedPage(page, other, info.outputPath("cor"));
  expect(result.normalized).toMatchObject({ different: 1, channels: [1, 0, 0, 0] });
  expect(result.issues).toContainEqual(
    expect.stringContaining("selo reto: página inteira: 1 de"),
  );
  await expect(original).toHaveAttribute("style", "color:navy");
});
