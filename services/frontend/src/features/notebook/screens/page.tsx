import { Calendar } from "~/features/notebook/calendar";
import { pages } from "~/features/notebook/layout";
import { Book } from "~/features/notebook/overview";
import { Errors } from "~/features/notebook/review";
import { readerPath } from "~/features/notebook/worker/policy";
import { type Choice, Offline, readCatalog } from "~/features/offline/library";
import { Reader } from "~/features/offline/reader";
import { accessOf, readAccess } from "./access";
import { Guest } from "./guest";
import { Arrival, Connection, Moved } from "./notices";

type Api = (path: string, init?: RequestInit) => Promise<Response>;
type Data = { items?: Choice[] | null; offlineDisabled?: boolean } | null;

export const movedPath = "/sincronizar";

export function matches(pathname: string) {
  return (
    Object.hasOwn(pages, pathname) || pathname === readerPath || pathname === movedPath
  );
}

export async function loadPage(url: URL, api: Api): Promise<unknown> {
  if (url.pathname === readerPath) {
    return null;
  }

  const access = await readAccess(api);

  if (url.pathname === "/caderno/sem-rede") {
    return { access, ...(await readCatalog(() => api("/api/offline"))) };
  }

  return { access };
}

export function Page({ url: input, data }: { url: string | URL; data: unknown }) {
  const url = new URL(input, "https://atlas.local");
  const state = data as Data;

  if (url.pathname === readerPath && !state?.offlineDisabled) {
    return <Reader key={url.search} id={url.searchParams.get("aula") ?? ""} />;
  }

  return (
    <div className="wrap page notebook" data-area="notebook">
      <Screen url={url} data={state} />
    </div>
  );
}

function Screen({ url, data }: { url: URL; data: Data }) {
  const access = accessOf(data);
  const path = url.pathname;

  if (data?.offlineDisabled) {
    return <Connection />;
  }

  if (path === "/caderno/sem-rede") {
    return (
      <Offline initial={data?.items ?? null} lesson={url.searchParams.get("aula")} />
    );
  }

  if (path === movedPath) {
    return <Moved />;
  }

  return (
    <>
      {access.session === "none" ? (
        <Guest path={path} registration={access.registrationOpen} />
      ) : (
        <Notebook url={url} />
      )}
      {path === "/caderno" && <Arrival />}
    </>
  );
}

function Notebook({ url }: { url: URL }) {
  switch (url.pathname) {
    case "/caderno/erros":
      return <Errors />;
    case "/caderno/revisao":
      return <Calendar />;
    default:
      return <Book manual={url.searchParams.get("fila") === "revisao"} />;
  }
}
