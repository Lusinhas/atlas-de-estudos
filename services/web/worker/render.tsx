import { renderToString } from "react-dom/server.edge";
import { StaticRouter } from "react-router";

import { App, pageTitle, recognizes } from "../src/application";
import { CatalogContext } from "../src/features/study/initial";
import { prefetch } from "./catalog";
import { type Bindings, pageHeaders } from "./delivery";

export async function renderPage(url: URL, method: string, env: Bindings) {
  const status = recognizes(url.pathname) ? 200 : 404;
  const headers = pageHeaders();
  if (method === "HEAD") {
    return new Response(null, { status, headers });
  }

  const template = await env.ASSETS.fetch(new URL("/index.html", url));
  if (!template.ok) {
    return new Response("Interface indisponível.", { status: 503, headers });
  }

  const html = await renderContent(url, env, template);
  return new Response(html, { status, headers });
}

async function renderContent(url: URL, env: Bindings, template: Response) {
  const { markup, state } = await prefetch(env.API, url, (catalog) =>
    renderToString(
      <StaticRouter location={url.pathname + url.search}>
        <CatalogContext.Provider value={catalog}>
          <App />
        </CatalogContext.Provider>
      </StaticRouter>,
    ),
  );
  const seed = state
    ? '<script type="application/json" id="catalog-initial">' +
      JSON.stringify(state).replaceAll("<", "\\u003c") +
      "</script>"
    : "";
  return (await template.text())
    .replace(
      "<title>Atlas de Estudos</title>",
      () => `<title>${pageTitle(url.pathname)}</title>`,
    )
    .replace('<div id="atlas"></div>', () => `<div id="atlas">${markup}</div>${seed}`);
}
