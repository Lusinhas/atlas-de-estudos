import { renderToString } from "react-dom/server.edge";
import { Atlas } from "~/application/client/app";
import { route, type Snapshot } from "~/application/routing";

import { Preload } from "./preload";

export function documentResponse(page: Snapshot, method: string) {
  const headers = {
    "content-type": "text/html; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
    "referrer-policy": "strict-origin-when-cross-origin",
    "x-frame-options": "DENY",
    "content-security-policy": [
      "default-src 'self'",
      "script-src 'self'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' https: data: blob:",
      "font-src 'self'",
      "media-src 'self' blob:",
      "worker-src 'self' blob:",
      "object-src 'none'",
      "base-uri 'none'",
      "frame-ancestors 'none'",
      "form-action 'self'",
    ].join("; "),
  };
  let markup = "";

  if (method === "GET") {
    try {
      markup = renderToString(<Document page={page} />);
    } catch {
      page.status = 503;
      page.data = null;
      markup = renderToString(<Document page={page} />);
    }
  }

  const body = method === "HEAD" ? null : `<!doctype html>${markup}`;

  return new Response(body, { status: page.status, headers });
}

function Document({ page }: { page: Snapshot }) {
  const { Page } = route(new URL(page.url).pathname);
  const payload = JSON.stringify(page).replace(/</g, "\\u003c");

  return (
    <html lang="pt-BR">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{page.title}</title>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="stylesheet" href="/math/katex.min.css" />
        <link rel="stylesheet" href="/app.css" />
        <Preload page={page} />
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
