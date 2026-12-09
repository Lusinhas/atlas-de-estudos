import { renderToString } from "react-dom/server.edge";
import { Atlas } from "~/application/client/app";
import { route, type Snapshot } from "~/application/routing";
import { isListing, section } from "~/application/routing/section";
import { documentHeaders } from "~/application/worker";
import { Identity } from "~/features/identity/layout";
import { ProseRecord, ProseRecorder } from "~/features/lesson/prose";
import { readerPath } from "~/features/sync/worker/policy";
import type { Menu, Theme } from "~/ui/appearance";
import { sessionOf } from "~/ui/session";
import { appScript, Head } from "./head";

interface BodyProps {
  page: Snapshot;
  path: string;
  record: ProseRecord;
  slot: string;
}

interface DocumentProps {
  page: Snapshot;
  preferences: Preferences;
  record: ProseRecord;
  slot: string;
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
  const body = method === "HEAD" ? null : documentMarkup(shown, preferences);

  const headers = new Headers(documentHeaders);
  headers.set("vary", "Cookie");

  if (requestId) {
    headers.set("x-request-id", requestId);
  }

  if (page.student?.id || page.student?.restricted || page.team !== undefined) {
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

function documentMarkup(page: Snapshot, preferences: Preferences) {
  const record = new ProseRecord();
  const slot = crypto.randomUUID();
  const markup = renderToString(
    <Document page={page} preferences={preferences} record={record} slot={slot} />,
  );

  return `<!doctype html>${markup.replace(slot, () => pageState(page, record))}`;
}

function pageState(page: Snapshot, record: ProseRecord) {
  const snapshot = isListing(page) ? { ...page, data: null } : page;
  const state = record.empty
    ? JSON.stringify(snapshot)
    : JSON.stringify(snapshot, (_, value) => record.swap(value));

  return state.replace(/</g, "\\u003c");
}

function Document({ page, preferences, record, slot }: DocumentProps) {
  const { theme, menu } = preferences;
  const path = new URL(page.url).pathname;
  const listing = isListing(page);

  return (
    <html
      lang="pt-BR"
      data-student={page.student?.id}
      data-session={sessionOf(page.student)}
      data-theme={theme === "system" ? undefined : theme}
      data-menu={menu === "collapsed" ? menu : undefined}
    >
      <Head page={page} view={sheetView(page, path)} listing={listing} theme={theme} />
      <Body page={page} path={path} record={record} slot={slot} />
    </html>
  );
}

function Body({ page, path, record, slot }: BodyProps) {
  const Page = page.landing ? Identity : route(path).Page;

  return (
    <body>
      <div id="atlas">
        <ProseRecorder value={record}>
          <Atlas page={page} screen={<Page url={page.url} data={page.data} />} />
        </ProseRecorder>
      </div>
      <script id="atlas-state" type="application/json">
        {slot}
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
