import type { Browser } from "@playwright/test";
import { Access } from "./access";
import { Traffic } from "./traffic";

export function reader(origin: string, paths: string[], discovering = false) {
  const access = new Access(origin, paths, discovering);
  const failures = new Set<string>();
  const traffic = new Traffic(access, discovering, failures);
  return {
    failures,
    authorize: (url: URL | string) => discovering && access.visit(url),
    traffic,
  };
}

export async function openPage(
  browser: Browser,
  origin: string,
  viewport: { width: number; height: number },
  paths: string[],
  discovering = false,
  session = reader(origin, paths, discovering),
) {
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
    await context.routeWebSocket(/.*/, (socket) => socket.close());
    await context.route(/.*/, (route) => session.traffic.handle(route));

    return {
      page: await context.newPage(),
      failures: session.failures,
      authorize: session.authorize,
      close: () => context.close(),
    };
  } catch (error) {
    await context.close();

    throw error;
  }
}
