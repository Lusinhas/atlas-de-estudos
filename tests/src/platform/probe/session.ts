import type { Browser, BrowserContextOptions } from "@playwright/test";
import { origin, PublicAccess } from "./access";
import { notebook, openLesson } from "./journey";

type Check = "skipped" | "ok" | "failed";

export interface Report {
  status: "disabled" | "configuration" | "ok" | "failed";
  lesson: Check;
  notebook: Check;
}

export function report(status: Report["status"]): Report {
  return { status, lesson: "skipped", notebook: "skipped" };
}

export async function probe(
  browser: Browser,
  address: string,
  viewport?: BrowserContextOptions["viewport"],
): Promise<Report> {
  const access = new PublicAccess(origin(address));
  const result = report("failed");
  const context = await browser.newContext({
    acceptDownloads: false,
    serviceWorkers: "block",
    storageState: { cookies: [], origins: [] },
    locale: "pt-BR",
    viewport,
  });
  const controller = new AbortController();
  const stop = () => {
    controller.abort();
    return context.close().catch(() => {});
  };
  const deadline = setTimeout(() => void stop(), 45_000);

  try {
    context.setDefaultTimeout(7_000);
    context.setDefaultNavigationTimeout(12_000);
    await context.routeWebSocket(/.*/, (socket) => socket.close());
    await context.route(/.*/, (route) => access.handle(route, controller.signal));
    const page = await context.newPage();

    result.lesson = "failed";
    const path = await openLesson(page, access);
    result.lesson = "ok";
    result.notebook = "failed";
    await notebook(page, access, path);
    result.notebook = "ok";
    result.status = "ok";
  } catch {
    result.status = "failed";
  } finally {
    clearTimeout(deadline);
    await stop();
  }

  return result;
}
