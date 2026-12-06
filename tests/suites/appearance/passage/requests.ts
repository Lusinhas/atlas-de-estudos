import type { CDPSession, Page, Request, Route } from "@playwright/test";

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
    let matched = false;
    if (request.method() === "GET" && request.frame() === page.mainFrame()) {
      if (request.isNavigationRequest()) {
        matched = true;
      } else if (url.pathname.endsWith(".data")) {
        url.pathname = url.pathname.slice(0, -5);
        url.searchParams.delete("_routes");
        const { result } = await session.send("Runtime.evaluate", {
          expression: "window.atlasDestination",
          returnByValue: true,
        });
        if (result.value === url.href) {
          matched = true;
        }
      }

      if (matched) {
        destination ??= url;
        loading ??= request;
        pending.resolve();
        await release.promise;
      }
    }

    await route.fallback();
  }

  await page.route(filter, handle);

  async function arrive() {
    const next = destination;
    const ready =
      next && page.url() !== next.href
        ? page.waitForEvent("framenavigated", {
            predicate: (frame) => frame === page.mainFrame(),
            timeout: 15_000,
          })
        : Promise.resolve();

    release.resolve();
    await ready;
    const response = await loading?.response();
    if (response && (response.status() < 300 || response.status() >= 400)) {
      await response.finished();
    }
  }

  return {
    pending: pending.promise,
    held: () => Boolean(destination),
    arrive,
    close: async () => {
      release.resolve();
      await page.unroute(filter, handle);
    },
  };
}
