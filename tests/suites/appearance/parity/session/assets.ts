export type Kind =
  | "document"
  | "image"
  | "script"
  | "style"
  | "font"
  | "json"
  | "router";

const files: [Kind, RegExp][] = [
  ["script", /^\/(?:app\.js|(?:modules|assets)\/[\w.-]+\.js)$/],
  ["style", /^\/(?:app\.css|math\/katex\.min\.css|assets\/[\w.-]+\.css)$/],
  ["font", /^\/(?:fonts|assets|math\/fonts)\/(?:[\w-]+\/)*[\w.-]+\.woff2?$/],
  [
    "image",
    /^\/(?:atlas\.svg|favicon\.svg|art\/(?:[\w-]+\/)*[\w.-]+\.(?:png|jpe?g|webp|svg))$/,
  ],
];

export function asset(url: URL) {
  if (!url.search) {
    return files.find(([, path]) => path.test(url.pathname))?.[0];
  }
}

const manifestRoute =
  /^\/(?:$|(?:admin|aulas|busca|cadastro|caderno|conta|pagina-sem-registro|provas|questoes|redacoes|simulados|sincronizar|treinos|verificar-email)(?:\/[a-z0-9-]+)*\/?$)/i;

export function routerManifest(url: URL, pages?: ReadonlySet<string>) {
  const version = url.searchParams.get("version");
  const paths = url.searchParams.get("paths")?.split(",");

  if (
    url.pathname !== "/__manifest" ||
    url.searchParams.size !== 2 ||
    !version ||
    !/^[a-f0-9]{8,64}$/i.test(version) ||
    !paths?.length ||
    paths.length > 128
  ) {
    return false;
  }

  return paths.every((path) => {
    if (path.length > 200 || !manifestRoute.test(path)) {
      return false;
    }

    return (
      !pages ||
      [...pages].some((entry) => {
        const approved = entry.split("?")[0];
        return path === approved || approved.startsWith(`${path}/`);
      })
    );
  });
}

export function routerDocument(url: URL) {
  if (!url.pathname.endsWith(".data")) {
    return;
  }

  const routes = url.searchParams.get("_routes");
  if (routes && !/^[a-z0-9_,-]{1,180}$/i.test(routes)) {
    return;
  }

  const page = new URL(url);
  page.pathname = url.pathname === "/_.data" ? "/" : url.pathname.slice(0, -5);
  page.searchParams.delete("_routes");
  return page;
}

export function restrictManifest(url: URL, pages: ReadonlySet<string>) {
  if (!routerManifest(url)) return;

  const subset = new URL(url);
  const paths = url.searchParams.get("paths")?.split(",") ?? [];
  const approved = paths.filter((path) => {
    subset.searchParams.set("paths", path);
    return routerManifest(subset, pages);
  });
  if (approved.length) {
    subset.searchParams.set("paths", approved.join(","));
    return subset;
  }
}
