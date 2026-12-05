import type { Page } from "@playwright/test";

export const control = '<button class="control">Continuar</button>';

export async function surface(page: Page, origin: string, content: string, css = "") {
  const path = `https://${origin}.test/estudos`;
  await page.route(path, (route) =>
    route.fulfill({
      contentType: "text/html; charset=utf-8",
      body: `<!doctype html><meta name="viewport" content="width=device-width">
    <style>body{margin:0;background:white;height:1800px}
    .control{display:grid;place-items:center;box-sizing:border-box;
    background:#def;color:#234;border:2px solid #234;
    width:160px;height:48px;font:16px sans-serif}${css}</style>${content}`,
    }),
  );
  await page.goto(path);

  return page.locator(".control");
}
