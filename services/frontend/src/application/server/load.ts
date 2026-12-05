import { pageTitle, route, type Snapshot, UnknownPage } from "~/application/routing";

export function redirect(url: URL) {
  const prefix = "/aulas/estrategias-de-prova";

  if (url.pathname === prefix || url.pathname.startsWith(`${prefix}/`)) {
    const next = new URL(url);
    next.pathname = `/treinos/estrategias${url.pathname.slice(prefix.length)}`;

    return next.href;
  }

  return null;
}

export async function load(
  request: Request,
  api: { fetch(r: Request): Promise<Response> },
) {
  const url = new URL(request.url);
  const handler = route(url.pathname);
  const state: Snapshot = { url: url.href, data: null, status: 200, title: "" };

  try {
    state.data = await handler.loadPage(url, (path, init) => {
      const target = new URL(path, url);

      if (target.origin !== url.origin || !target.pathname.startsWith("/api/")) {
        throw new TypeError("Endereço de API incompatível.");
      }

      const headers = new Headers(init?.headers);

      headers.set("cookie", request.headers.get("cookie") ?? "");

      return api.fetch(new Request(target, { ...init, headers }));
    });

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

    state.status = code >= 400 && code < 600 ? code : 503;
  }

  state.title = pageTitle(url, state.status, state.data);

  return state;
}
