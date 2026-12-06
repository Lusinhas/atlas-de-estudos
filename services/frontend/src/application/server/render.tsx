import { renderToString } from "react-dom/server.edge";
import { Atlas } from "~/application/client/app";
import { route, type Snapshot } from "~/application/routing";
import { isListing } from "~/application/routing/catalog";
import { documentHeaders } from "~/application/worker";
import { Identity } from "~/features/identity/layout";
import { readerPath } from "~/features/notebook/worker/policy";
import { isSectionPage } from "~/ui/header/links";
import { Preload } from "./preload";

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
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="stylesheet" href="/math/katex.min.css" />
        <link rel="stylesheet" href="/app.css" />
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
        <script type="module" src="/app.js" />
      </body>
    </html>
  );
}
