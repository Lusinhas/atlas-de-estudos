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
  private generation = 0;

  constructor(
    private readonly edge: Edge = edgeCache,
    private readonly clock: () => number = Date.now,
  ) {}

  async read(runtime: WorkerRuntime, origin: string): Promise<Site> {
    if (this.held && this.held.until > this.clock()) {
      return this.held.site;
    }

    const generation = this.generation;
    const site = await this.lookup(runtime, origin, generation);
    const result = site ?? this.held?.site ?? defaultSite;

    return generation === this.generation ? this.hold(result) : result;
  }

  async observe(request: Request, response: Response) {
    const url = new URL(request.url);

    if (request.method !== "PATCH" || url.pathname !== changes || !response.ok) {
      return;
    }

    const body = await response
      .clone()
      .json()
      .catch(() => undefined);

    await this.replace(url.origin, complete(body) ? parseSite(body) : undefined);
  }

  async purge(origin: string) {
    await this.replace(origin);
  }

  private async replace(origin: string, site?: Site) {
    this.generation += 1;
    this.held = undefined;

    if (site) {
      this.hold(site);
    }

    await this.settle(keyFor(origin));
  }

  private async lookup(runtime: WorkerRuntime, origin: string, generation: number) {
    const key = keyFor(origin);
    const stored = await this.stored(key);

    if (stored) {
      return stored;
    }

    const site = await this.fetched(runtime, origin);

    if (site && generation === this.generation) {
      await this.store(key, site);

      if (generation !== this.generation) {
        await this.settle(key);
      }
    }

    return site;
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

  private async settle(key: string) {
    const site = this.held?.site;

    if (site) {
      await this.store(key, site);
    } else {
      await this.edge()
        ?.delete(key)
        .catch(() => false);
    }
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

function complete(body: unknown) {
  const fields = (body ?? {}) as Record<string, unknown>;

  return ["name", "shortName", "version"].every(
    (field) => typeof fields[field] === "string",
  );
}

function edgeCache() {
  return (globalThis as { caches?: { default?: Cache } }).caches?.default;
}
