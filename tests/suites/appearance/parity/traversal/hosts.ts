import { join } from "node:path";
import { catalog } from "@frontend/scripts/assets/catalog";
import type { Browser, BrowserContext, Page, Route } from "@playwright/test";
import { production, startCandidate, startRestricted } from "~/appearance/hosting";
import type { PublishedPolicy } from "~/appearance/hosting/policy";
import type { ReplicaPair } from "~/appearance/hosting/replicas";
import type { Side } from "~/appearance/parity/exploration/contract";
import { openPage, reader } from "~/appearance/parity/session";
import type { Environment, Stage } from "./options";

let localArt: Promise<Map<string, string>> | undefined;

async function fixtureImage(route: Route, url: URL) {
  if (
    url.origin !== "https://cdn-icons-png.flaticon.com" ||
    route.request().method() !== "GET" ||
    route.request().resourceType() !== "image"
  ) {
    return false;
  }

  localArt ??= catalog().then(
    (entries) =>
      new Map(
        entries.filter((asset) => asset.work).map((asset) => [asset.url, asset.path]),
      ),
  );
  const path = (await localArt).get(url.href);

  if (!path) {
    return false;
  }

  const file = Bun.file(join("services/frontend/dist", path));

  if (!(await file.exists())) {
    return false;
  }

  await route.fulfill({
    body: Buffer.from(await file.arrayBuffer()),
    contentType: file.type,
  });
  return true;
}

export async function publishedHost(
  browser: Browser,
  policy: PublishedPolicy,
  environment: Environment,
  stage: Stage,
) {
  const host = policy.accessRequired
    ? await startRestricted(policy)
    : await startCandidate();
  const viewport = { width: environment.width, height: environment.height };
  const origins = { reference: production, candidate: host.origin };
  const policyBySide = {
    reference: reader(production, stage.paths, true),
    candidate: reader(host.origin, stage.paths, true),
  };
  const pages = new Set<Awaited<ReturnType<typeof openPage>>>();

  async function reset() {
    const opened: Awaited<ReturnType<typeof openPage>>[] = [];
    const close = async () => {
      await Promise.allSettled(opened.map((item) => item.close()));
      for (const item of opened) {
        pages.delete(item);
      }
    };

    async function open(side: Side) {
      const item = await openPage(
        browser,
        origins[side],
        viewport,
        stage.paths,
        true,
        policyBySide[side],
      );
      pages.add(item);
      opened.push(item);
      await item.page.emulateMedia({ reducedMotion: environment.motion });
      return item.page;
    }

    try {
      const reference = await open("reference");
      const candidate = await open("candidate");
      return {
        sessions: { reference, candidate },
        referenceOrigin: origins.reference,
        candidateOrigin: origins.candidate,
        close,
      };
    } catch (error) {
      await close();
      throw error;
    }
  }

  return {
    reset,
    authorize: (url: string, side: Side) => policyBySide[side].authorize(url),
    trafficFailures: () =>
      policyBySide.reference.failures.size + policyBySide.candidate.failures.size,
    close: async () => {
      await Promise.allSettled([...pages].map((item) => item.close()));
      await host.close();
    },
  };
}

export async function disposablePages(
  browser: Browser,
  pair: ReplicaPair,
  { width, height, motion }: Environment,
) {
  const contexts: BrowserContext[] = [];
  const close = async () => {
    await Promise.allSettled(contexts.map((context) => context.close()));
    await pair.close();
  };

  async function page(side: Side): Promise<Page> {
    const origin = pair[side];
    const context = await browser.newContext({
      viewport: { width, height },
      locale: "pt-BR",
      timezoneId: "America/Sao_Paulo",
      reducedMotion: motion,
      hasTouch: width < 500,
      serviceWorkers: "block",
      acceptDownloads: false,
    });
    contexts.push(context);
    await context.routeWebSocket(/.*/, (socket) => socket.close());
    await context.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      if (url.origin === origin) {
        await route.fallback();
      } else if (!(await fixtureImage(route, url))) {
        await route.abort("blockedbyclient");
      }
    });
    const result = await context.newPage();
    const credentials = pair.credentials?.[side];

    if (credentials) {
      const { username, email, password } = credentials;
      const endpoint = username ? "admin" : "student";
      const response = await result.request.post(`${origin}/api/${endpoint}/login`, {
        headers: { Origin: origin },
        data: username ? { username, password } : { email, password },
        maxRedirects: 0,
      });

      if (!response.ok()) {
        throw new Error(`Login da réplica ${side} falhou (HTTP ${response.status()}).`);
      }
    }

    return result;
  }

  try {
    const reference = await page("reference");
    const candidate = await page("candidate");
    return {
      sessions: { reference, candidate },
      referenceOrigin: pair.reference,
      candidateOrigin: pair.candidate,
      close,
    };
  } catch (error) {
    await close();
    throw error;
  }
}
