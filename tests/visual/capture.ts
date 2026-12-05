import type { Browser, BrowserContext } from "@playwright/test";

export async function session(
  browser: Browser,
  viewport: { width: number; height: number },
) {
  const context = await browser.newContext({
    viewport,
    locale: "pt-BR",
    timezoneId: "America/Sao_Paulo",
    deviceScaleFactor: 1,
    reducedMotion: "reduce",
    serviceWorkers: "block",
  });

  await context.route("**/*", (route) =>
    ["GET", "HEAD"].includes(route.request().method())
      ? route.continue()
      : route.abort(),
  );

  await context.route("https://cdn-icons-png.flaticon.com/**", async (route) => {
    const file = await fetch(route.request().url(), {
      redirect: "error",
      signal: AbortSignal.timeout(10_000),
    }).catch(() => null);

    if (!file) {
      await route.abort();
      return;
    }

    await route.fulfill({
      status: file.status,
      contentType: file.headers.get("content-type") || "image/png",
      body: Buffer.from(await file.arrayBuffer()),
    });
  });

  return context;
}

export async function photograph(
  context: BrowserContext,
  url: URL,
  filename: string,
  scrollRatio: number,
) {
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));

  try {
    const response = await page.goto(url.href, { waitUntil: "load", timeout: 45_000 });

    await page.locator("main").waitFor({ state: "visible" });

    const idle = await page.waitForLoadState("networkidle", { timeout: 4_000 }).then(
      () => true,
      () => false,
    );
    await page
      .waitForFunction(
        () => {
          const content = document.querySelector("main")?.textContent ?? "";

          return (
            !!content.trim() &&
            !/carregando (?:o |a )?(?:acervo|conteúdo|aula|curso)/i.test(content)
          );
        },
        undefined,
        { timeout: 10_000 },
      )
      .catch(() => undefined);
    await page.evaluate(async (ratio) => {
      await document.fonts.ready;

      const distance = document.documentElement.scrollHeight - innerHeight;
      scrollTo({ top: Math.round(ratio * distance), behavior: "instant" });

      await new Promise<void>((done) =>
        requestAnimationFrame(() => requestAnimationFrame(() => done())),
      );
    }, scrollRatio);

    const images = await page.evaluate(async () => {
      const visible = [...document.images].filter((image) => {
        const rect = image.getBoundingClientRect();
        return rect.width && rect.height && rect.top < innerHeight && rect.bottom > 0;
      });
      await Promise.allSettled(visible.map((image) => image.decode()));

      return visible.map((image) => ({
        source: image.currentSrc,
        description: image.alt,
        loaded: image.complete && image.naturalWidth > 0,
      }));
    });
    await page.screenshot({ path: filename, animations: "disabled", caret: "hide" });

    return {
      status: response?.status(),
      networkIdle: idle,
      loading: await page
        .locator("main")
        .getByText(/^Carregando/i)
        .allTextContents(),
      heading: await page.getByRole("main").locator("h1").allTextContents(),
      overflow: await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth + 1,
      ),
      images,
      errors,
    };
  } finally {
    await page.close();
  }
}
