import { section } from "~/application/routing/section";
import { sectionOrder } from "~/ui/header";

const key = "atlas:arrival";

export function rememberDeparture() {
  let target: string | undefined;
  if (Reflect.has(window, "onpageswap")) {
    window.navigation?.addEventListener(
      "navigate",
      ({ destination, downloadRequest }) => {
        target =
          destination.sameDocument || downloadRequest ? undefined : destination.url;
      },
    );
    window.addEventListener("pageswap", ({ activation }) => {
      if (activation && activation.navigationType !== "reload") {
        save(activation.entry.url ?? target);
      }

      target = undefined;
    });

    return;
  }

  document.addEventListener("click", (event) => {
    target = undefined;
    const link = event.target instanceof Element && event.target.closest("a[href]");

    if (
      link instanceof HTMLAnchorElement &&
      !event.defaultPrevented &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey &&
      !event.shiftKey &&
      event.button === 0 &&
      !link.hasAttribute("download") &&
      (!link.target || link.target === "_self")
    ) {
      target = link.href;
    }
  });
  window.addEventListener("pagehide", () => {
    save(target);
    target = undefined;
  });
}

function save(target?: string | null) {
  const url = target && URL.parse(target);

  if (!url || url.origin !== location.origin || !section(url.pathname)) {
    return;
  }

  try {
    const from = sectionOrder(location.pathname);
    const to = sectionOrder(url.pathname);
    sessionStorage.setItem(key, JSON.stringify([from, to]));
  } catch {
    // O navegador pode desabilitar o armazenamento da aba.
  }
}

export function takeDeparture() {
  try {
    const stored = sessionStorage.getItem(key);

    if (stored !== null) {
      sessionStorage.removeItem(key);
      const [from, to] = JSON.parse(stored);

      if (Number.isInteger(from) && to === sectionOrder(location.pathname)) {
        return from as number;
      }
    }
  } catch {
    // A navegação nativa também funciona quando o armazenamento está indisponível.
  }

  const source = window.navigation?.activation?.from?.url || document.referrer;
  const url = source && URL.parse(source);

  return url && url.origin === location.origin ? sectionOrder(url.pathname) : null;
}
