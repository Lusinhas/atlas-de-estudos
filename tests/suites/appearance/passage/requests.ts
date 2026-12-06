import type { CDPSession, Page, Request, Route } from "@playwright/test";
import { routerDocument } from "~/appearance/parity/session";

declare global {
  interface Window {
    atlasDestination?: string;
  }
}

export async function navigationRequests(page: Page, session: CDPSession) {
  const pending = Promise.withResolvers<void>();
  const release = Promise.withResolvers<void>();
  const origin = new URL(page.url()).origin;
  const filter = (url: URL) => url.origin === origin;
  let destination: URL | undefined;
  let loading: Request | undefined;

  async function handle(route: Route) {
    const request = route.request();
    const url = new URL(request.url());
    const target = routerDocument(url);
    let matched = false;
    if (request.method() === "GET" && request.frame() === page.mainFrame()) {
      if (request.isNavigationRequest()) {
        matched = true;
      } else if (target) {
        const { result } = await session.send("Runtime.evaluate", {
          expression: "window.atlasDestination",
          returnByValue: true,
        });
        if (result.value === target.href) {
          matched = true;
        }
      }

      if (matched) {
        destination ??= target ?? url;
        loading ??= request;
        pending.resolve();
        await release.promise;
      }
    }

    await route.fallback();
  }

  await page.route(filter, handle);

  async function arrive() {
    if (!destination || !loading) {
      throw new Error("Nenhuma navegação foi interceptada.");
    }

    const ready =
      loading.isNavigationRequest() || page.url() !== destination.href
        ? page.waitForEvent("framenavigated", {
            predicate: (frame) => frame === page.mainFrame(),
            timeout: 15_000,
          })
        : Promise.resolve();
    const incoming = loading.response().then((response) => {
      if (!response) {
        throw new Error("A navegação observada não recebeu resposta.");
      }

      return response;
    });

    release.resolve();

    const [, response] = await Promise.all([ready, incoming]);
    await page.waitForLoadState("domcontentloaded", { timeout: 15_000 });

    if (response.status() < 300 || response.status() >= 400) {
      await response.finished();
    }
  }

  return {
    pending: pending.promise,
    held: () => Boolean(destination),
    readsInPlace: () => loading?.isNavigationRequest() === false,
    arrive,
    close: async () => {
      release.resolve();
      await page.unroute(filter, handle);
    },
  };
}
