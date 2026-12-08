import {
  legacyAddress,
  legacyStep,
  linkStep,
  type Step,
  safeNext,
  withStep,
} from "./links";

type Show = (step: Step | undefined, opener?: Element | null) => void;

const show = retrying(() => import("./host").then(({ mount }): Show => mount()));

export function watchDialog() {
  const current = new URL(location.href);
  const legacy = legacyStep(current);

  if (legacy && !current.hash) {
    const next = safeNext(current.searchParams.get("next"), current.origin);
    const home = new URL(current);
    home.pathname = "/";
    location.replace(withStep(home, legacy, next));
    return;
  }

  document.addEventListener("click", intercept);
  window.addEventListener("popstate", () => void sync());
  void sync();
}

export function openAccess(step: Step, next?: string, fallback?: string) {
  const current = new URL(location.href);
  const open = current.searchParams.has("acesso");
  const kept = next ?? (open ? current.searchParams.get("next") : null);
  const target = withStep(current, step, safeNext(kept, current.origin));
  const opener = document.activeElement;

  if (open) {
    history.replaceState(history.state, "", target);
  } else {
    history.pushState({ access: true }, "", target);
  }

  show().then(
    (render) => render(step, opener),
    () =>
      location.assign(fallback ?? legacyAddress(step, safeNext(kept, current.origin))),
  );
}

export function retrying<T>(load: () => Promise<T>) {
  let pending: Promise<T> | undefined;

  const get = () => {
    pending ??= load().catch((error: unknown) => {
      pending = undefined;
      throw error;
    });

    return pending;
  };

  return Object.assign(get, { loaded: () => pending !== undefined });
}

function intercept(event: MouseEvent) {
  const link = target(event);
  const url = link ? new URL(link.href) : undefined;
  const step = url && link ? stepOf(url, link) : undefined;

  if (!url || !step) {
    return;
  }

  event.preventDefault();
  link?.focus({ preventScroll: true });
  openAccess(step, safeNext(url.searchParams.get("next"), url.origin), link?.href);
}

function target(event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0) {
    return undefined;
  }

  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    return undefined;
  }

  const link = (event.target as Element | null)?.closest?.("a[href]");

  return link instanceof HTMLAnchorElement && !link.target ? link : undefined;
}

function stepOf(url: URL, link: HTMLAnchorElement) {
  if (url.origin !== location.origin) {
    return undefined;
  }

  if (url.pathname === "/admin" && link.closest("#menu-mais")) {
    return "equipe";
  }

  return linkStep(url);
}

async function sync() {
  const step = linkStep(new URL(location.href));

  if (step || show.loaded()) {
    (await show().catch(() => () => undefined))(step);
  }
}
