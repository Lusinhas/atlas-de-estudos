import {
  accountEntry,
  authorize,
  editorialTeam,
  privateRedirect,
} from "~/application/access";
import { pageTitle, route, type Snapshot, UnknownPage } from "~/application/routing";
import { siteCache } from "~/application/site";
import type { WorkerRuntime } from "~/application/worker";
import { accountScreen, screenTitle } from "~/features/identity/layout/route";
import { identityPath } from "~/features/identity/session";
import { readerPath } from "~/features/notebook/worker/policy";
import { pageApi } from "./subrequest";

function redirectLegacy(url: URL) {
  const prefix = "/aulas/estrategias-de-prova";

  if (url.pathname === "/sincronizar") {
    return new URL("/caderno?aviso=sincronizacao", url).href;
  }

  if (url.pathname === prefix || url.pathname.startsWith(`${prefix}/`)) {
    const next = new URL(url);
    next.pathname = `/treinos/estrategias${url.pathname.slice(prefix.length)}`;

    return next.href;
  }

  return null;
}

export async function load(request: Request, runtime: WorkerRuntime) {
  const url = new URL(request.url);
  const handler = route(url.pathname);
  const site = await siteCache.read(runtime, url.origin);
  const state: Snapshot = { url: url.href, data: null, status: 200, title: "", site };

  try {
    const api = pageApi(request, runtime);
    const { redirect, student, landing, denied } = await authorize(url, api);

    if (redirect) {
      return privateRedirect(redirect);
    }

    if (student) {
      state.landing = landing;
      state.student = {
        restricted: student.accessRequired,
        id: student.id,
        name: student.id ? student.username || student.email || undefined : undefined,
        editorial: student.role === "admin" || student.role === "editor",
        registrationOpen: student.registrationOpen,
      };
    }

    if (denied) {
      state.status = 403;
      state.title = pageTitle(url, state.status, null, site);
      return state;
    }

    const location = redirectLegacy(url);
    if (location) {
      return new Response(null, {
        status: 308,
        headers: { location, "cache-control": "private, no-store", vary: "Cookie" },
      });
    }

    const offline = url.pathname === readerPath || url.pathname === "/caderno/sem-rede";
    if (offline && student?.accessRequired && !student.authenticated) {
      state.data = { offlineDisabled: true };
    } else if (url.pathname === "/" && !landing && student) {
      state.data = {
        accessRequired: student.accessRequired,
        authenticated: student.authenticated,
        registrationOpen: student.registrationOpen,
      };
    } else if (student && (landing || identityPath(url.pathname))) {
      state.data = student;
      const screen = accountScreen(url, student.authenticated);
      const title =
        screen === "cadastro" && !student.registrationOpen
          ? "Cadastro fechado"
          : screenTitle(screen, site);
      state.title = `${title} · ${site.name}`;
    } else {
      state.data = await handler.loadPage(url, api);
    }

    if (handler.Page === UnknownPage) {
      state.status = 404;
    } else if (state.data && typeof state.data === "object" && "status" in state.data) {
      const code = Number(state.data.status);

      if (code >= 400 && code < 600) {
        state.status = code;
      }
    }

    if (state.status < 500) {
      state.team = await editorialTeam(request, api, student?.id);
    }
  } catch (error) {
    const code = Number((error as { status?: number })?.status);
    const httpError = Number.isInteger(code) && code >= 400 && code < 600;
    if (!httpError) {
      runtime.failure("ssr_data", 503);
    }

    if (!state.student && url.pathname === "/" && !accountEntry(url)) {
      state.student = { restricted: true, editorial: false };
      state.data = { accessRequired: true };
      state.title = pageTitle(url, 200, null, site);
      return state;
    }

    state.status = httpError ? code : 503;
  }

  state.title ||= pageTitle(url, state.status, state.data, site);

  return state;
}
