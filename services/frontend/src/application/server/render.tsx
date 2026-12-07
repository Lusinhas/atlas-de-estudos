import { renderToString } from "react-dom/server.edge";
import { Atlas } from "~/application/client/app";
import { route, type Snapshot } from "~/application/routing";
import { isListing } from "~/application/routing/catalog";
import { section } from "~/application/routing/section";
import { documentHeaders } from "~/application/worker";
import { Identity } from "~/features/identity/layout";
import { readerPath } from "~/features/notebook/worker/policy";
import type { Menu, Theme } from "~/ui/appearance";
import { isSectionPage } from "~/ui/header";
import { sessionOf } from "~/ui/session";
import { appScript, Head } from "./head";

interface BodyProps {
  page: Snapshot;
  path: string;
  listing: boolean;
}

interface Preferences {
  theme: Theme;
  menu: Menu;
}

const defaults: Preferences = { theme: "system", menu: "expanded" };

export function documentResponse(
  page: Snapshot,
  method: string,
  requestId?: string,
  preferences: Preferences = defaults,
) {
  const shown =
    preferences.menu === "collapsed" ? { ...page, menu: "collapsed" as const } : page;
  const markup =
    method === "HEAD"
      ? null
      : renderToString(<Document page={shown} preferences={preferences} />);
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

function Document({ page, preferences }: { page: Snapshot; preferences: Preferences }) {
  const { theme, menu } = preferences;
  const path = new URL(page.url).pathname;
  const listing = isListing(page);
  const sectionPage = !page.landing && page.status === 200 && isSectionPage(path);

  return (
    <html
      lang="pt-BR"
      data-student={page.student?.id}
      data-session={sessionOf(page.student)}
      data-section-page={sectionPage || undefined}
      data-theme={theme === "system" ? undefined : theme}
      data-menu={menu === "collapsed" ? menu : undefined}
    >
      <Head page={page} view={sheetView(page, path)} listing={listing} theme={theme} />
      <Body page={page} path={path} listing={listing} />
    </html>
  );
}

function Body({ page, path, listing }: BodyProps) {
  const Page = page.landing ? Identity : route(path).Page;
  const snapshot = listing ? { ...page, data: null } : page;
  const payload = JSON.stringify(snapshot).replace(/</g, "\\u003c");

  return (
    <body>
      <div id="atlas">
        <Atlas page={page} screen={<Page url={page.url} data={page.data} />} />
      </div>
      <script id="atlas-state" type="application/json">
        {payload}
      </script>
      <script type="module" src={appScript()} />
    </body>
  );
}

function sheetView(page: Snapshot, path: string) {
  if (page.landing) {
    return "identity";
  }

  return path === readerPath ? "reader" : section(path);
}
