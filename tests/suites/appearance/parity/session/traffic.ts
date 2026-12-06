import type { Route } from "@playwright/test";
import { serveArtwork } from "~/appearance/hosting/artwork";
import type { Access } from "./access";
import { type Download, read } from "./read";

export class Traffic {
  private readonly staticFiles = new Map<string, Promise<Download>>();

  constructor(
    private readonly access: Access,
    private readonly discovering = false,
    private readonly failures?: Set<string>,
  ) {}

  async handle(route: Route) {
    const request = route.request();
    const original = new URL(request.url());
    const navigation = request.isNavigationRequest();
    const type = request.resourceType();
    const url =
      request.method() === "GET" && (type === "fetch" || type === "xhr")
        ? (this.access.manifest(original) ?? original)
        : original;
    const kind = this.access.resource(url, navigation, type);
    if (!kind && (await serveArtwork(route, url))) {
      return;
    }

    if (request.method() !== "GET" || !kind) {
      if (navigation || request.method() !== "GET") {
        this.failures?.add(`${request.method()} ${url.pathname}`);
      }

      await route.abort("blockedbyclient");

      return;
    }

    try {
      const load = () =>
        read(
          url,
          kind,
          (next) => {
            if (this.discovering && navigation) {
              this.access.visit(next);
            }

            return this.access.resource(next, navigation, type) === kind;
          },
          undefined,
          undefined,
          this.discovering,
        );
      const result =
        kind === "document" || kind === "json" || kind === "router"
          ? load()
          : this.cached(url, load);
      await route.fulfill(await result);
    } catch {
      this.failures?.add(`Falha de leitura: ${url.pathname}`);
      await route.abort("failed").catch(() => {});
    }
  }

  private cached(url: URL, load: () => Promise<Download>) {
    const key = url.href;
    let result = this.staticFiles.get(key);
    if (!result) {
      result = load().catch((error) => {
        this.staticFiles.delete(key);

        throw error;
      });
      this.staticFiles.set(key, result);
    }

    return result;
  }
}
