import { isIP } from "node:net";
import type { Route } from "@playwright/test";
import { asset } from "~/appearance/parity/session/assets";
import { read } from "~/appearance/parity/session/read";

const segment = /^[a-z0-9][a-z0-9-]{0,160}$/;

export function origin(value: string) {
  const url = URL.parse(value);
  const loopback = url && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  const publicHost =
    url &&
    url.protocol === "https:" &&
    !url.port &&
    !isIP(url.hostname) &&
    /^(?:[a-z0-9-]+\.)+[a-z][a-z0-9-]*$/.test(url.hostname) &&
    !/\.(?:localhost|local|internal)$/.test(url.hostname);
  if (
    !url ||
    url.href !== `${url.origin}/` ||
    !(publicHost || (loopback && ["http:", "https:"].includes(url.protocol)))
  ) {
    throw new Error("Origem da sonda inválida.");
  }

  return url.origin;
}

export class PublicAccess {
  private readonly pages = new Set(["/aulas", "/caderno"]);
  private readonly api = new Set(["/api/lessons", "/api/aulas"]);

  constructor(readonly origin: string) {}

  select(parent: string, links: string[]) {
    const prefix = `${parent}/`;
    const path = links.find(
      (link) => link.startsWith(prefix) && segment.test(link.slice(prefix.length)),
    );
    if (!path || !this.pages.has(parent)) {
      throw new Error("O acervo precisa de uma aula publicada.");
    }

    this.pages.add(path);
    const parts = path.slice("/aulas/".length);
    const endpoints =
      parent === "/aulas" ? ["courses", "cursos"] : ["lessons", "aulas"];
    for (const endpoint of endpoints) {
      this.api.add(`/api/${endpoint}/${parts}`);
    }

    return path;
  }

  async handle(route: Route, signal: AbortSignal, session?: string) {
    const request = route.request();
    const url = new URL(request.url());
    const sameSite = url.origin === this.origin && !url.username && !url.password;
    const kind =
      sameSite &&
      !url.search &&
      !url.hash &&
      (request.isNavigationRequest()
        ? this.pages.has(url.pathname) && "document"
        : this.api.has(url.pathname)
          ? "json"
          : asset(url));

    if (request.method() !== "GET" || !kind || signal.aborted) {
      await route.abort("blockedbyclient").catch(() => {});
      return;
    }

    try {
      const cookie = kind === "document" || kind === "json" ? session : undefined;
      await route.fulfill(await read(url, kind, () => false, signal, cookie));
    } catch {
      await route.abort("failed").catch(() => {});
    }
  }
}
