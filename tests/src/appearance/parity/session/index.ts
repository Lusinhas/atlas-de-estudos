import type { Browser, Page } from "@playwright/test";
import { Access } from "./access";
import { Traffic } from "./traffic";

export async function openPage(
  browser: Browser,
  origin: string,
  viewport: { width: number; height: number },
  paths: string[],
): Promise<{ page: Page; close(): Promise<void> }> {
  const access = new Access(origin, paths);
  const context = await browser.newContext({
    viewport,
    locale: "pt-BR",
    timezoneId: "America/Sao_Paulo",
    deviceScaleFactor: 1,
    colorScheme: "light",
    reducedMotion: "reduce",
    serviceWorkers: "block",
    acceptDownloads: false,
    storageState: { cookies: [], origins: [] },
  });

  try {
    const traffic = new Traffic(access);
    await context.routeWebSocket(/.*/, (socket) => socket.close());
    await context.route(/.*/, (route) => traffic.handle(route));

    return { page: await context.newPage(), close: () => context.close() };
  } catch (error) {
    await context.close();

    throw error;
  }
}
