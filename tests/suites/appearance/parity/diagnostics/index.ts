import type { Page } from "@playwright/test";

export function paintCanvas(page: Page, red: number) {
  return page.locator("canvas").evaluate((canvas, value) => {
    const context = (canvas as HTMLCanvasElement).getContext("2d");
    if (!context) throw new Error("Canvas 2D indisponível");
    context.fillStyle = `rgb(${value} 120 180)`;
    context.fillRect(0, 0, 1, 1);
  }, red);
}

export const atlasFooter = `<footer class="footer" style="display:block">
  <div class="footerBar"><nav class="footerLinks" aria-label="Rodapé">Aulas</nav></div>
</footer>`;

export async function openFooterPair(
  reference: Page,
  candidate: Page,
  footer = atlasFooter,
) {
  await Promise.all([
    open(reference, "referencia", footer),
    open(candidate, "candidata", ""),
  ]);
}

async function open(page: Page, side: string, extra: string) {
  const url = `https://${side}.test/aulas`;
  await page.route(url, (route) =>
    route.fulfill({
      contentType: "text/html; charset=utf-8",
      body: `<!doctype html><style>
      body { margin: 0 }
      main { height: 1050px }
      h1 { margin: 0 }
      #dot { position: absolute; top: 950px; left: 25px; width: 1px; height: 1px }
      footer { margin-top: 15px; height: 100px; color: white; background: #203977 }
    </style><main><h1>Aulas</h1><span id="dot"></span></main>${extra}`,
    }),
  );
  await page.goto(url);
}
