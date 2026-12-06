import { expect, type Page, test } from "@playwright/test";
import { compareApprovedPage } from "~/appearance/approved";
import { links } from "./links";

async function openCredits(page: Page, historical: boolean) {
  const url = historical ? "https://antigo.test/" : "https://atual.test/";
  const credits = links
    .map(([label, href]) => `<a href="${href}">${label}</a>`)
    .join("");
  await page.route(url, (route) =>
    route.fulfill({
      contentType: "text/html; charset=utf-8",
      body: `<!doctype html><style>
        * { box-sizing: border-box }
        body { margin: 0; background: white }
        main > div { display: grid; gap: .8rem; padding: 32px 32px 0 }
        .aboutContent { padding-bottom: 32px }
        .faq-items small { display: flex; flex-wrap: wrap; align-content: flex-start;
          gap: .25rem 1rem; min-height: calc(clamp(1.15rem, 3.5vw, 3rem) - .8rem);
          padding-bottom: .5rem }
        .faq-items a { color: #284e91; text-underline-offset: 3px }
      </style><main><div class="${historical ? "aboutContent" : "faq-items"}">
        <details><summary>Pergunta</summary>Resposta</details>
        ${historical ? "" : `<small>${credits}</small>`}
      </div></main>`,
    }),
  );
  await page.goto(url);
}

test("um pixel alterado dentro do link de créditos continua reprovando a página", async ({
  page,
  context,
}, info) => {
  const current = await context.newPage();
  await Promise.all([openCredits(page, true), openCredits(current, false)]);
  const baseline = await compareApprovedPage(
    page,
    current,
    info.outputPath("creditos"),
  );
  expect(baseline.normalized).toMatchObject({ complete: true, different: 0 });
  expect(baseline.issues).toEqual([]);

  await current
    .locator("small a")
    .first()
    .evaluate((link) => {
      link.style.background =
        "linear-gradient(#feffff, #feffff) 0 0 / 1px 1px no-repeat";
    });
  const changed = await compareApprovedPage(page, current, info.outputPath("pixel"));
  expect(changed.normalized).toMatchObject({ different: 1, channels: [1, 0, 0, 0] });
  expect(changed.issues).toContainEqual(
    expect.stringContaining("página inteira: 1 de"),
  );
  await expect(page.locator("main small")).toHaveCount(0);
});
