import { isPublicRead, production } from "~/appearance/hosting/resources/contract";
import { art, asset, type Kind, routerManifest } from "./assets";

const sections = new Set([
  "aulas",
  "busca",
  "pagina-sem-registro",
  "provas",
  "questoes",
  "redacoes",
  "simulados",
  "treinos",
]);

export class Access {
  private readonly pages = new Set<string>();
  private readonly origin: string;

  constructor(
    origin: string,
    paths: string[],
    private readonly discovering = false,
  ) {
    const base = new URL(origin);
    const loopback = ["127.0.0.1", "[::1]", "localhost"].includes(base.hostname);
    if (
      base.href !== `${base.origin}/` ||
      !(base.origin === production || (loopback && base.protocol === "http:"))
    ) {
      throw new Error("A comparação exige o Atlas público ou um Worker local.");
    }

    this.origin = base.origin;
    for (const path of paths) {
      const page = new URL(path, base);
      const group = page.pathname.split("/")[1];
      const personal =
        /^\/(?:sincronizar|caderno(?:\/(?:erros|revisao|sem-rede(?:\/leitor\.html)?))?)$/.test(
          page.pathname,
        );
      if (
        page.origin !== base.origin ||
        page.username ||
        page.password ||
        (page.pathname !== "/" && !personal && !sections.has(group))
      ) {
        throw new Error("O roteiro contém uma página fora das seções públicas.");
      }

      this.pages.add(address(page));
    }
  }

  visit(destination: string | URL) {
    const page = URL.parse(String(destination), this.origin);
    if (
      !page ||
      page.origin !== this.origin ||
      page.username ||
      page.password ||
      /^(?:\/api(?:\/|$)|\/__)/.test(page.pathname)
    ) {
      return false;
    }

    this.pages.add(address(page));
    return true;
  }

  resource(url: URL, navigation: boolean, type: string): Kind | undefined {
    if (url.username || url.password) {
      return;
    }

    if (url.origin !== this.origin) {
      return !navigation && type === "image" && art(url) ? "image" : undefined;
    }

    if (navigation) {
      return this.pages.has(address(url)) ? "document" : undefined;
    }

    if (
      (type === "fetch" || type === "xhr") &&
      routerManifest(url, this.discovering ? undefined : this.pages)
    ) {
      return "json";
    }

    if (url.pathname.endsWith(".data") && (type === "fetch" || type === "xhr")) {
      const page = new URL(url);
      page.pathname = page.pathname.slice(0, -5);
      const routes = page.searchParams.get("_routes");

      if (routes && !/^[a-z0-9_,-]{1,180}$/i.test(routes)) {
        return;
      }

      page.searchParams.delete("_routes");
      return this.pages.has(address(page)) ? "router" : undefined;
    }

    if (url.pathname.startsWith("/api/")) {
      if (!isPublicRead(url)) {
        return;
      }

      return type === "image" ? "image" : "json";
    }

    return asset(url);
  }
}

function address(url: URL) {
  return `${url.pathname}?${url.searchParams.toString()}`;
}
