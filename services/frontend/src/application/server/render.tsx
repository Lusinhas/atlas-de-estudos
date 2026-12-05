import { renderToString } from "react-dom/server.edge";
import { Atlas } from "~/application/client/app";
import { route, type Snapshot } from "~/application/routing";
import { documentHeaders } from "~/application/worker";

import { Preload } from "./preload";

export function documentResponse(page: Snapshot, method: string) {
  const markup = method === "HEAD" ? null : renderToString(<Document page={page} />);
  const body = markup === null ? null : `<!doctype html>${markup}`;

  return new Response(body, { status: page.status, headers: documentHeaders });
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
