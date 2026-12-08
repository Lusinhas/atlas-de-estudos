import {
  clickedStep,
  legacyAddress,
  legacyStep,
  linkStep,
  type Step,
  safeNext,
  withStep,
} from "~/features/identity/links";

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
  const clicked = clickedStep(event);

  if (!clicked) {
    return;
  }

  const { link, url, step } = clicked;

  event.preventDefault();
  link.focus({ preventScroll: true });
  openAccess(step, safeNext(url.searchParams.get("next"), url.origin), link.href);
}

async function sync() {
  const step = linkStep(new URL(location.href));

  if (step || show.loaded()) {
    (await show().catch(() => () => undefined))(step);
  }
}
