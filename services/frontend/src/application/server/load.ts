import { accountEntry, authorize, editorialTeam } from "~/application/access";
import { pageTitle, route, type Snapshot, UnknownPage } from "~/application/routing";
import { siteCache } from "~/application/site";
import type { WorkerRuntime } from "~/application/worker";
import { identityPath } from "~/features/identity/session";
import { readerPath } from "~/features/sync/worker/policy";
import { accessResponse, legacyResponse, localData, profile } from "./state";
import { pageApi } from "./subrequest";

type Settled<T> = { value: T } | { error: unknown };

const signedIn = /(?:^|;\s*)atlas_student_session=/;

export async function load(request: Request, runtime: WorkerRuntime) {
  const url = new URL(request.url);
  const handler = route(url.pathname);
  const api = pageApi(request, runtime);
  const reading = siteCache.read(runtime, url.origin);
  const access = settle(authorize(url, api));
  const early = ahead(request, url) ? settle(handler.loadPage(url, api)) : undefined;
  const site = await reading;
  const state: Snapshot = { url: url.href, data: null, status: 200, title: "", site };

  try {
    const { redirect, student, landing, denied } = unwrap(await access);
    const answered = accessResponse(redirect) ?? legacyResponse(url);

    if (answered) {
      return answered;
    }

    profile(state, student, landing);

    if (denied) {
      state.status = 403;
      state.title = pageTitle(url, state.status, null, site);
      return state;
    }

    state.data =
      localData(state, request, student, landing) ??
      (early ? unwrap(await early) : await handler.loadPage(url, api));
    state.status = statusOf(state.data, handler.Page === UnknownPage);

    if (state.status < 500) {
      state.team = await editorialTeam(request, api, student?.id);
    }
  } catch (error) {
    return failed(state, url, runtime, error);
  }

  state.title ||= pageTitle(url, state.status, state.data, site);

  return state;
}

function ahead(request: Request, url: URL) {
  const path = url.pathname;
  const local =
    path === "/" ||
    path === readerPath ||
    path.startsWith("/caderno/sem-rede") ||
    path.startsWith("/admin") ||
    identityPath(path);

  return !local && signedIn.test(request.headers.get("cookie") ?? "");
}

function settle<T>(promise: Promise<T>): Promise<Settled<T>> {
  return promise.then(
    (value) => ({ value }),
    (error) => ({ error }),
  );
}

function unwrap<T>(settled: Settled<T>): T {
  if ("error" in settled) {
    throw settled.error;
  }

  return settled.value;
}

function statusOf(data: unknown, unknown: boolean) {
  if (unknown) {
    return 404;
  }

  const code =
    data && typeof data === "object" && "status" in data ? Number(data.status) : 0;

  return code >= 400 && code < 600 ? code : 200;
}

function failed(state: Snapshot, url: URL, runtime: WorkerRuntime, error: unknown) {
  const code = Number((error as { status?: number })?.status);
  const known = Number.isInteger(code) && code >= 400 && code < 600;

  if (!known) {
    runtime.failure("ssr_data", 503);
  }

  if (!state.student && url.pathname === "/" && !accountEntry(url)) {
    state.student = { restricted: true, editorial: false };
    state.data = { accessRequired: true };
    state.title = pageTitle(url, 200, null, state.site);
    return state;
  }

  state.status = known ? code : 503;
  state.title ||= pageTitle(url, state.status, state.data, state.site);

  return state;
}
