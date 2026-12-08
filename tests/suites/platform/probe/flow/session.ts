import type { Browser, BrowserContextOptions } from "@playwright/test";
import {
  type Credentials,
  origin,
  ProbeIdentity,
  PublicAccess,
} from "~/platform/probe/network";
import { notebook, openLesson } from "./journey";

type Check = "skipped" | "ok" | "failed";

export interface Report {
  status: "disabled" | "configuration" | "restricted" | "ok" | "failed";
  lesson: Check;
  notebook: Check;
  durationMs: Partial<Record<"access" | "lesson" | "notebook" | "logout", number>>;
}

export function report(status: Report["status"]): Report {
  return { status, lesson: "skipped", notebook: "skipped", durationMs: {} };
}

export async function probe(
  browser: Browser,
  address: string,
  viewport?: BrowserContextOptions["viewport"],
  credentials: Credentials = {},
): Promise<Report> {
  const access = new PublicAccess(origin(address));
  const result = report("failed");
  const measure = async <T>(
    stage: keyof Report["durationMs"],
    check: () => Promise<T>,
  ) => {
    const start = performance.now();
    try {
      return await check();
    } finally {
      result.durationMs[stage] = Math.round(performance.now() - start);
    }
  };
  const context = await browser.newContext({
    acceptDownloads: false,
    serviceWorkers: "block",
    storageState: { cookies: [], origins: [] },
    locale: "pt-BR",
    viewport,
  });
  const controller = new AbortController();
  const identity = new ProbeIdentity(access.origin, controller.signal);
  const stop = () => {
    controller.abort();
    return context.close().catch(() => {});
  };
  const deadline = setTimeout(() => void stop(), 45_000);

  try {
    const state = await measure("access", () => identity.start(credentials));
    if (state !== "ready") {
      result.status = state;
      return result;
    }

    context.setDefaultTimeout(7_000);
    context.setDefaultNavigationTimeout(12_000);
    await context.routeWebSocket(/.*/, (socket) => socket.close());
    await context.route(/.*/, (route) =>
      access.handle(route, controller.signal, identity.header),
    );
    const page = await context.newPage();

    result.lesson = "failed";
    const path = await measure("lesson", () => openLesson(page, access));
    result.lesson = "ok";

    if (identity.signedIn) {
      result.notebook = "failed";
      await measure("notebook", () => notebook(page, access, path));
      result.notebook = "ok";
    }

    result.status = "ok";
  } catch {
    result.status = "failed";
  } finally {
    clearTimeout(deadline);
    await stop();
    await measure("logout", () => identity.close()).catch(() => {
      result.status = "failed";
    });
  }

  return result;
}
