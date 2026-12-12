import { privateRedirect } from "~/application/access";
import type { Snapshot } from "~/application/routing";
import { readLayout } from "~/features/home/hint";
import { accountScreen, screenTitle } from "~/features/identity/layout/route";
import { identityPath } from "~/features/identity/session";
import type { session } from "~/features/identity/session/model";
import { readerPath } from "~/features/sync/worker/policy";
import { defaultSite } from "~/ui/brand";

type Student = ReturnType<typeof session>;

const strategies = "/aulas/estrategias-de-prova";

export function accessResponse(redirect?: string) {
  return redirect ? privateRedirect(redirect) : undefined;
}

export function legacyResponse(url: URL) {
  const location = legacyPath(url);

  if (!location) {
    return undefined;
  }

  return new Response(null, {
    status: 308,
    headers: { location, "cache-control": "private, no-store", vary: "Cookie" },
  });
}

export function profile(state: Snapshot, student?: Student, landing?: boolean) {
  if (!student) {
    return;
  }

  state.landing = landing;
  state.student = {
    restricted: student.accessRequired,
    id: student.id,
    name: student.id ? student.username || student.email || undefined : undefined,
    editorial: student.role === "admin" || student.role === "editor",
    registrationOpen: student.registrationOpen,
  };
}

export function localData(
  state: Snapshot,
  request: Request,
  student?: Student,
  landing?: boolean,
) {
  const url = new URL(request.url);
  const offline = url.pathname === readerPath || url.pathname === "/caderno/sem-rede";

  if (offline && student?.accessRequired && !student.authenticated) {
    return { offlineDisabled: true };
  }

  if (url.pathname === "/" && !landing && student) {
    const { accessRequired, authenticated, registrationOpen } = student;
    const layout = readLayout(request.headers.get("cookie"), student.id);

    return { accessRequired, authenticated, registrationOpen, layout };
  }

  if (student && (landing || identityPath(url.pathname))) {
    const screen = accountScreen(url, student.authenticated);
    const closed = screen === "cadastro" && !student.registrationOpen;
    const site = state.site ?? defaultSite;
    const title = closed ? "Cadastro fechado" : screenTitle(screen, site);
    state.title = `${title} · ${site.name}`;

    return student;
  }

  return undefined;
}

function legacyPath(url: URL) {
  if (url.pathname === "/sincronizar") {
    return new URL("/caderno?aviso=sincronizacao", url).href;
  }

  if (url.pathname !== strategies && !url.pathname.startsWith(`${strategies}/`)) {
    return null;
  }

  const next = new URL(url);
  next.pathname = `/treinos/estrategias${url.pathname.slice(strategies.length)}`;

  return next.href;
}
