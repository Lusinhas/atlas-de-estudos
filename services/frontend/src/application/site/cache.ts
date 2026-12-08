import type { WorkerRuntime } from "~/application/worker";
import { defaultSite, parseSite, type Site } from "~/ui/brand";

interface Held {
  site: Site;
  until: number;
}

type Edge = () => Cache | undefined;

const memory = 10_000;
const shared = "public, max-age=60";
const changes = "/api/admin/site";

export class SiteCache {
  private held?: Held;
  private pending?: Promise<Site>;
  private generation = 0;

  constructor(
    private readonly edge: Edge = edgeCache,
    private readonly clock: () => number = Date.now,
  ) {}

  read(runtime: WorkerRuntime, origin: string): Promise<Site> {
    if (this.held && this.held.until > this.clock()) {
      return Promise.resolve(this.held.site);
    }

    if (!this.pending) {
      const pending = this.refresh(runtime, origin).finally(() => {
        if (this.pending === pending) {
          this.pending = undefined;
        }
      });
      this.pending = pending;
    }

    return this.pending;
  }

  async observe(request: Request, response: Response) {
    const url = new URL(request.url);

    if (request.method === "PATCH" && url.pathname === changes && response.ok) {
      await this.purge(url.origin);
    }
  }

  async purge(origin: string) {
    this.generation += 1;
    this.held = undefined;
    this.pending = undefined;
    await this.edge()
      ?.delete(keyFor(origin))
      .catch(() => false);
  }

  private async refresh(runtime: WorkerRuntime, origin: string) {
    const generation = this.generation;
    const key = keyFor(origin);
    const stored = await this.stored(key);
    const site = stored ?? (await this.fetched(runtime, origin));
    const current = generation === this.generation;

    if (current && site && !stored) {
      await this.store(key, site);
    }

    const result = site ?? this.held?.site ?? defaultSite;

    return current ? this.hold(result) : result;
  }

  private async stored(key: string) {
    const cached = await this.edge()
      ?.match(key)
      .catch(() => undefined);
    const body = cached?.ok ? await cached.json().catch(() => undefined) : undefined;

    return body === undefined ? undefined : parseSite(body);
  }

  private async fetched(runtime: WorkerRuntime, origin: string) {
    const request = new Request(new URL("/api/site", origin), {
      headers: { accept: "application/json" },
    });
    const response = await runtime.forward("API", request);
    const body = response.ok ? await response.json().catch(() => undefined) : undefined;

    return body === undefined ? undefined : parseSite(body);
  }

  private async store(key: string, site: Site) {
    const headers = { "content-type": "application/json", "cache-control": shared };
    const copy = new Response(JSON.stringify(site), { headers });

    await this.edge()
      ?.put(key, copy)
      .catch(() => undefined);
  }

  private hold(site: Site) {
    this.held = { site, until: this.clock() + memory };

    return site;
  }
}

export const siteCache = new SiteCache();

function keyFor(origin: string) {
  return new URL("/__atlas/site", origin).href;
}

function edgeCache() {
  return (globalThis as { caches?: { default?: Cache } }).caches?.default;
}
