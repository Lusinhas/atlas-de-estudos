import { renderToString } from "react-dom/server.edge";
import { Atlas } from "~/application/client/app";
import { route, type Snapshot } from "~/application/routing";
import { isListing } from "~/application/routing/catalog";
import { section } from "~/application/routing/section";
import { documentHeaders } from "~/application/worker";
import { Identity } from "~/features/identity/layout";
import { readerPath } from "~/features/notebook/worker/policy";
import { isSectionPage } from "~/ui/header";
import { appScript, Preload, StyleSheets } from "./preload";

const summary =
  "Aulas, questões comentadas e provas dos vestibulares brasileiros para entender, " +
  "praticar e revisar.";
const fonts = [
  "/fonts/plex/normal.woff2",
  "/fonts/mono/regular.woff2",
  "/fonts/mono/medium.woff2",
  "/fonts/jersey/regular.woff2",
];
const transitions =
  "@media (prefers-reduced-motion: no-preference) {" +
  " @view-transition { navigation: auto; types: atlas-navigation; } }";
const mathPattern = /\$|\\[[(]|\[math\]/i;

export function documentResponse(page: Snapshot, method: string, requestId?: string) {
  const markup = method === "HEAD" ? null : renderToString(<Document page={page} />);
  const body = markup === null ? null : `<!doctype html>${markup}`;

  const headers = new Headers(documentHeaders);
  headers.set("vary", "Cookie");

  if (requestId) {
    headers.set("x-request-id", requestId);
  }

  if (page.student?.id || page.student?.restricted) {
    headers.set("cache-control", "private, no-store");
  } else if (
    page.student &&
    new URL(page.url).pathname === readerPath &&
    page.status === 200
  ) {
    headers.set("x-atlas-offline", "public");
  }

  return new Response(body, { status: page.status, headers });
}

function Document({ page }: { page: Snapshot }) {
  const path = new URL(page.url).pathname;
  const Page = page.landing ? Identity : route(path).Page;
  const listing = isListing(page);
  const snapshot = listing ? { ...page, data: null } : page;
  const payload = JSON.stringify(snapshot).replace(/</g, "\\u003c");

  return (
    <html
      lang="pt-BR"
      data-student={page.student?.id}
      data-section-page={
        (!page.landing && page.status === 200 && isSectionPage(path)) || undefined
      }
    >
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{page.title}</title>
        <meta name="description" content={summary} />
        <meta name="color-scheme" content="dark" />
        <meta name="theme-color" content="#121722" />
        <style>{transitions}</style>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        {fonts.map((font) => (
          <link
            rel="preload"
            href={font}
            as="font"
            type="font/woff2"
            crossOrigin=""
            key={font}
          />
        ))}
        <link
          rel="stylesheet"
          href="/math/katex.min.css"
          media={blockingMath(page) ? undefined : "print"}
          data-math=""
        />
        <StyleSheets view={sheetView(page, path)} />
        <link
          rel="expect"
          href="#conteudo"
          blocking="render"
          media="(prefers-reduced-motion: no-preference)"
        />
        <Preload page={page} listing={listing} />
      </head>
      <body>
        <div id="atlas">
          <Atlas page={page} screen={<Page url={page.url} data={page.data} />} />
        </div>
        <script id="atlas-state" type="application/json">
          {payload}
        </script>
        <script type="module" src={appScript()} />
      </body>
    </html>
  );
}

function blockingMath(page: Snapshot) {
  return (
    !page.landing &&
    page.status < 400 &&
    mathPattern.test(JSON.stringify(page.data ?? null))
  );
}

function sheetView(page: Snapshot, path: string) {
  if (page.landing) {
    return "identity";
  }

  return path === readerPath ? "reader" : section(path);
}
