import { Calendar } from "~/features/notebook/calendar";
import { Book, Tools } from "~/features/notebook/overview";
import { Errors } from "~/features/notebook/review";
import { readerPath } from "~/features/notebook/worker/policy";
import { type Choice, Offline, readCatalog } from "~/features/offline/library";
import { Reader } from "~/features/offline/reader";
import { Sync } from "~/features/vault/connection";
import { PageHeader } from "~/ui/elements";
import { Connection } from "./connection";
import { pages } from "./pages";
import { Trail } from "./trail";

export function matches(pathname: string) {
  return Object.hasOwn(pages, pathname) || pathname === readerPath;
}

export async function loadPage(
  url: URL,
  api: (path: string, init?: RequestInit) => Promise<Response>,
): Promise<unknown> {
  if (url.pathname === "/caderno/sem-rede") {
    return readCatalog(() => api("/api/offline"));
  }

  return null;
}

export function Page({ url: input, data }: { url: string | URL; data: unknown }) {
  const url = new URL(input, "https://atlas.local");
  const offlineDisabled = data && typeof data === "object" && "offlineDisabled" in data;

  if (url.pathname === readerPath && !offlineDisabled) {
    return <Reader key={url.search} id={url.searchParams.get("aula") ?? ""} />;
  }

  const path = offlineDisabled ? "/caderno/sem-rede" : url.pathname;
  const { title, eyebrow, description, image } = pages[path];

  return (
    <div className="wrap page notebook" data-area="notebook">
      <Trail path={path} title={title} />
      <PageHeader
        area="notebook"
        title={title}
        eyebrow={eyebrow}
        description={offlineDisabled ? undefined : description}
        image={image ? `/art/sections/${image}` : undefined}
      >
        {path === "/caderno" && <Tools />}
      </PageHeader>
      {offlineDisabled ? (
        <Connection />
      ) : (
        <Screen url={url} data={data as { items?: Choice[] | null } | null} />
      )}
    </div>
  );
}

function Screen({ url, data }: { url: URL; data: { items?: Choice[] | null } | null }) {
  switch (url.pathname) {
    case "/caderno":
      return <Book manual={url.searchParams.get("fila") === "revisao"} />;
    case "/caderno/erros":
      return <Errors />;
    case "/caderno/revisao":
      return <Calendar />;
    case "/sincronizar":
      return <Sync />;
    case "/caderno/sem-rede":
      return <Offline initial={data?.items ?? null} />;
    default:
      return null;
  }
}
