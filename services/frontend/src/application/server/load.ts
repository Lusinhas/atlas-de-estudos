import { pageTitle, route, type Snapshot, UnknownPage } from "~/application/routing";
import type { WorkerRuntime } from "~/application/worker";
import { pageApi } from "./subrequest";

export function redirect(url: URL) {
  const prefix = "/aulas/estrategias-de-prova";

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
  const state: Snapshot = { url: url.href, data: null, status: 200, title: "" };

  try {
    state.data = await handler.loadPage(url, pageApi(request, runtime));

    if (handler.Page === UnknownPage) {
      state.status = 404;
    } else if (state.data && typeof state.data === "object" && "status" in state.data) {
      const code = Number(state.data.status);

      if (code >= 400 && code < 600) {
        state.status = code;
      }
    }
  } catch (error) {
    const code = Number((error as { status?: number })?.status);

    if (Number.isInteger(code) && code >= 400 && code < 600) {
      state.status = code;
    } else {
      state.status = 503;
      runtime.failure("ssr_data", state.status);
    }
  }

  state.title = pageTitle(url, state.status, state.data);

  return state;
}
